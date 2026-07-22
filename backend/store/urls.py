from rest_framework.routers import DefaultRouter

from django.urls import path

from . import views

# DefaultRouter auto-generates the list/detail URL patterns (and names) for
# a ViewSet, so we don't hand-write /products/ and /products/<slug>/
# separately -- one line covers both plus the router's browsable-API index.
router = DefaultRouter()
router.register('products', views.ProductViewSet, basename='product')

urlpatterns = [
    path('orders/', views.create_order, name='order-create'),
    path('orders/<int:pk>/', views.get_order, name='order-detail'),
] + router.urls
