
from django.contrib import admin
from .models import Trip, SavedHotel


@admin.register(Trip)
class TripAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "place",
        "country",
        "start_date",
        "end_date",
        "budget",
        "status",
    )

    list_filter = ("status", "country")
    search_fields = ("place", "country", "user__username")
    ordering = ("-created_at",)


@admin.register(SavedHotel)
class SavedHotelAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "hotel_name",
        "destination",
        "user",
        "check_in",
        "check_out",
        "created_at",
    )

    search_fields = (
        "hotel_name",
        "destination",
        "user__username",
    )

    list_filter = ("destination", "created_at")
    ordering = ("-created_at",)
