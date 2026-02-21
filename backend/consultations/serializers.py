from rest_framework import serializers

from .models import Consultation


class ConsultationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Consultation
        fields = [
            "id",
            "patient",
            "symptoms",
            "diagnosis",
            "created_at",
            "ai_summary",
        ]
        read_only_fields = ["id", "created_at", "ai_summary"]
