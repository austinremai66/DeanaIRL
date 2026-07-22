from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.viewsets import ReadOnlyModelViewSet

from .models import Order, Product
from .serializers import OrderCreateSerializer, OrderReadSerializer, ProductSerializer


class ProductViewSet(ReadOnlyModelViewSet):
    """
    Exposes:
      GET /api/products/       -> list all products
      GET /api/products/<id>/  -> a single product's detail

    ReadOnlyModelViewSet (rather than the full ModelViewSet) deliberately
    has no create/update/delete endpoints -- in this project products are
    only ever managed through the Django admin, not the public API. That
    keeps "how do I add a product" and "how does a customer browse
    products" as two clearly separate concerns.
    """

    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    lookup_field = 'slug'  # look products up by /api/products/<slug>/ instead of numeric id


@api_view(['POST'])
def create_order(request):
    """
    POST /api/orders/  -- places an order (this project's stand-in for
    "checkout"). Expects:
        {
          "customer_name": "...",
          "customer_email": "...",
          "items": [{"product_id": 1, "quantity": 2}, ...]
        }
    Returns the created order (id, items, total_price) on success, or a
    400 with validation errors (e.g. insufficient stock) on failure.

    A plain @api_view function (rather than another viewset) fits better
    here: "place an order" is a single action, not a resource with its own
    list/retrieve/update/delete lifecycle the way products are.
    """
    serializer = OrderCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    order = serializer.save()
    return Response(OrderReadSerializer(order).data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
def get_order(request, pk):
    """GET /api/orders/<id>/ -- used by the order confirmation page."""
    try:
        order = Order.objects.get(pk=pk)
    except Order.DoesNotExist:
        return Response({'detail': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)
    return Response(OrderReadSerializer(order).data)
