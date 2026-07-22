from django.db import models


class Product(models.Model):
    """
    A single item for sale in the catalog.

    Kept intentionally minimal for a bare-bones store: no variants (size/
    color), no categories, no multi-image galleries. Add those later once
    the basic request/response cycle (Django <-> React) is working end to
    end -- see ROADMAP.md.
    """

    name = models.CharField(max_length=200)

    # URL-friendly identifier (e.g. "wireless-mouse"). Using this in the
    # frontend URL (/products/wireless-mouse) instead of a raw numeric ID
    # is a common e-commerce pattern and is friendlier to read/share.
    slug = models.SlugField(max_length=220, unique=True)

    description = models.TextField(blank=True)

    # DecimalField (not FloatField) for money: floats use binary
    # floating-point and can't represent amounts like 19.99 exactly, which
    # causes cents-level rounding errors after enough arithmetic. Decimal
    # stores the digits exactly.
    price = models.DecimalField(max_digits=8, decimal_places=2)

    # Plain integer stock count. No reservation/locking logic -- two people
    # could in theory buy the "last" unit at the same time. Fine for a local
    # practice project; a real store needs transactional stock checks.
    stock = models.PositiveIntegerField(default=0)

    # A plain URL string rather than Django's ImageField/FileField. That
    # avoids needing MEDIA_ROOT/MEDIA_URL setup and a real file storage
    # backend just to see a picture in the UI -- point it at any public
    # image URL (e.g. https://picsum.photos/...) for now.
    image_url = models.URLField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class Order(models.Model):
    """
    A completed (or in-progress) checkout. There is no user-account system
    in this bare-bones version, so an order is just identified by the
    contact details typed into the checkout form -- not tied to a login.
    See ROADMAP.md for adding real user accounts.
    """

    customer_name = models.CharField(max_length=200)
    customer_email = models.EmailField()

    created_at = models.DateTimeField(auto_now_add=True)

    # No real payment processor is wired up (see ROADMAP.md), so this only
    # ever gets set to True by our own "place order" endpoint immediately,
    # standing in for "payment succeeded". It exists so the data model
    # already has the shape a real payment integration would need.
    is_paid = models.BooleanField(default=False)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'Order #{self.pk} ({self.customer_email})'

    @property
    def total_price(self):
        """Sum of each line item's price_at_purchase * quantity."""
        return sum(item.line_total for item in self.items.all())


class OrderItem(models.Model):
    """
    One product line within an order, e.g. "2x Wireless Mouse".

    We snapshot the product's price into `price_at_purchase` at order time
    instead of always reading Product.price live. If the product's price
    changes next week, past orders must still show what the customer
    actually paid -- that's a real invariant of order history, not
    speculative future-proofing.
    """

    order = models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)

    # PROTECT (not CASCADE): deleting a product shouldn't silently delete
    # historical order records that reference it.
    product = models.ForeignKey(Product, on_delete=models.PROTECT)

    quantity = models.PositiveIntegerField(default=1)
    price_at_purchase = models.DecimalField(max_digits=8, decimal_places=2)

    def __str__(self):
        return f'{self.quantity}x {self.product.name}'

    @property
    def line_total(self):
        return self.price_at_purchase * self.quantity
