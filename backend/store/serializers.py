from rest_framework import serializers

from .models import Order, OrderItem, Product


class ProductSerializer(serializers.ModelSerializer):
    """Read-only view of a Product, used for the catalog list/detail pages."""

    class Meta:
        model = Product
        fields = ['id', 'name', 'slug', 'description', 'price', 'stock', 'image_url']


class OrderItemWriteSerializer(serializers.Serializer):
    """
    What the React checkout form sends us for each cart line: just a
    product id and a quantity. This is deliberately NOT a ModelSerializer
    for OrderItem, because the client should never be trusted to supply
    price_at_purchase itself -- the server looks up the current Product
    price and snapshots it. Accepting a client-supplied price would let
    anyone submit an order for $0.01.
    """

    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)


class OrderItemReadSerializer(serializers.ModelSerializer):
    """What we send back to the client describing a line item on an order."""

    product_name = serializers.CharField(source='product.name', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['product', 'product_name', 'quantity', 'price_at_purchase']


class OrderCreateSerializer(serializers.Serializer):
    """
    Validates the payload for POST /api/orders/ (placing an order).

    We use a plain Serializer (not ModelSerializer) for the write side
    because "create an order" is a business action with its own shape
    (customer info + a list of {product_id, quantity} pairs), not a
    1-to-1 mirror of the Order model's own fields.
    """

    customer_name = serializers.CharField(max_length=200)
    customer_email = serializers.EmailField()
    items = OrderItemWriteSerializer(many=True)

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError('An order must contain at least one item.')
        return items

    def create(self, validated_data):
        # All-or-nothing: if a later line item fails (e.g. insufficient
        # stock), we don't want to leave a half-created order in the
        # database, so the whole thing runs inside one DB transaction.
        from django.db import transaction

        items_data = validated_data.pop('items')

        with transaction.atomic():
            order = Order.objects.create(
                customer_name=validated_data['customer_name'],
                customer_email=validated_data['customer_email'],
                # No payment gateway is wired up in this bare-bones version,
                # so placing an order immediately counts as "paid". See
                # ROADMAP.md for adding a real checkout/payment step.
                is_paid=True,
            )

            for item in items_data:
                product = Product.objects.select_for_update().get(pk=item['product_id'])
                quantity = item['quantity']

                if product.stock < quantity:
                    raise serializers.ValidationError(
                        f'Not enough stock for "{product.name}" '
                        f'(have {product.stock}, requested {quantity}).'
                    )

                OrderItem.objects.create(
                    order=order,
                    product=product,
                    quantity=quantity,
                    # Snapshot today's price onto the order line -- see the
                    # OrderItem model docstring for why.
                    price_at_purchase=product.price,
                )

                product.stock -= quantity
                product.save(update_fields=['stock'])

        return order


class OrderReadSerializer(serializers.ModelSerializer):
    """What we send back after an order is placed, e.g. for a confirmation page."""

    items = OrderItemReadSerializer(many=True, read_only=True)
    total_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'customer_name', 'customer_email',
            'created_at', 'is_paid', 'items', 'total_price',
        ]
