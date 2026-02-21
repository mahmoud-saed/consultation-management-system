from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from services.ai_client import generate_summary

from .models import Consultation
from .serializers import ConsultationSerializer


class ConsultationViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    viewsets.GenericViewSet,
):
    queryset = Consultation.objects.select_related("patient").all().order_by("-created_at")
    serializer_class = ConsultationSerializer
    filterset_fields = ["patient"]

    @action(detail=True, methods=["post"], url_path="generate-summary")
    def generate_summary(self, request, pk=None):
        consultation = self.get_object()

        if not consultation.symptoms or not consultation.symptoms.strip():
            return Response(
                {"detail": "Consultation has no symptoms to summarise."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            summary = generate_summary(
                symptoms=consultation.symptoms,
                diagnosis=consultation.diagnosis,
            )
        except Exception:
            return Response(
                {"detail": "AI service unavailable."},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        consultation.ai_summary = summary
        consultation.save(update_fields=["ai_summary"])

        serializer = self.get_serializer(consultation)
        return Response(serializer.data, status=status.HTTP_200_OK)
