from django.contrib import admin

from .models import Order, OrderItem, Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    # Registering with the admin site gives us a free CRUD UI at /admin/ --
    # handy for adding/editing products by hand without writing any UI code.
    list_display = ('name', 'price', 'stock', 'created_at')
    prepopulated_fields = {'slug': ('name',)}  # auto-fills slug as you type the name


class OrderItemInline(admin.TabularInline):
    # Shows an order's line items inline on the Order admin page instead of
    # requiring a separate click-through, since an OrderItem is meaningless
    # without its parent Order.
    model = OrderItem
    extra = 0
    readonly_fields = ('product', 'quantity', 'price_at_purchase')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'customer_name', 'customer_email', 'is_paid', 'created_at')
    inlines = [OrderItemInline]
