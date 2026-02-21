from rest_framework import mixins, viewsets

from .models import Patient
from .serializers import PatientSerializer


class PatientViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    viewsets.GenericViewSet,
):
    queryset = Patient.objects.all().order_by("id")
    serializer_class = PatientSerializer
