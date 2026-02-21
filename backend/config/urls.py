from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from consultations.views import ConsultationViewSet
from patients.views import PatientViewSet

router = DefaultRouter()
router.register(r"patients", PatientViewSet, basename="patient")
router.register(r"consultations", ConsultationViewSet, basename="consultation")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include(router.urls)),
]
