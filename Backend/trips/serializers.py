
from rest_framework import serializers
from .models import Trip


class TripSerializer(serializers.ModelSerializer):
    class Meta:
        model = Trip
        fields = [
            "id",
            "place",
            "country",
            "start_date",
            "end_date",
            "budget",
            "notes",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


from .models import SavedHotel


class SavedHotelSerializer(serializers.ModelSerializer):
    class Meta:
        model = SavedHotel
        fields = "__all__"
        read_only_fields = [
            "id",
            "user",
            "created_at",
        ]
