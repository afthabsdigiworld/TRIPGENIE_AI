
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import Trip
from .serializers import TripSerializer
from .models import SavedHotel
from .serializers import SavedHotelSerializer


class TripListCreateView(generics.ListCreateAPIView):
    serializer_class = TripSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Trip.objects.filter(
            user=self.request.user
        ).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class TripDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TripSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Trip.objects.filter(
            user=self.request.user
        )

class SavedHotelListCreateView(generics.ListCreateAPIView):
    serializer_class = SavedHotelSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return SavedHotel.objects.filter(
            user=self.request.user
        ).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class SavedHotelDeleteView(generics.DestroyAPIView):
    serializer_class = SavedHotelSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return SavedHotel.objects.filter(
            user=self.request.user
        )
