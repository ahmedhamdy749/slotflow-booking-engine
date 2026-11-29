from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import OrganizationMemberListCreateView, OrganizationViewSet

router = DefaultRouter()
router.register(r'', OrganizationViewSet, basename='organization')

urlpatterns = [
    path('<slug:slug>/members/', OrganizationMemberListCreateView.as_view(), name='organization-members'),
    path('', include(router.urls)),
]