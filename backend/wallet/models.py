# Create your models here.
from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
import uuid


class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")

    # Unique UUID for tournaments
    player_uuid = models.UUIDField(editable=False, unique=True, null=True)

    # Wallet
    balance = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    # Game ID fields
    game_id = models.CharField(max_length=50, null=True, blank=True)
    game_id_verified = models.BooleanField(default=False)

    # KYC fields
    KYC_STATUS = (
        ("pending", "Pending"),
        ("approved", "Approved"),
        ("rejected", "Rejected")
    )
    kyc_status = models.CharField(max_length=20, choices=KYC_STATUS, default="pending")
    kyc_full_name = models.CharField(max_length=255, null=True, blank=True)
    kyc_id_type = models.CharField(max_length=50, null=True, blank=True)
    kyc_id_number = models.CharField(max_length=128, null=True, blank=True)
    kyc_document = models.FileField(upload_to="kyc_docs/", null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} profile"

class Transaction(models.Model):
    TX_TYPES = (("credit","Credit"),("debit","Debit"))
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE, related_name="transactions")
    tx_type = models.CharField(max_length=10, choices=TX_TYPES)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    note = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.tx_type} {self.amount} ({self.profile.user.username})"

class Withdrawal(models.Model):
    STATUS = (("pending","Pending"),("approved","Approved"),("rejected","Rejected"),("paid","Paid"))
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE, related_name="withdrawals")
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    requested_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS, default="pending")
    # Razorpay payout fields (if using payout API), or admin will mark paid and provide tx id:
    payout_id = models.CharField(max_length=255, blank=True, null=True)
    admin_note = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"WDR {self.amount} ({self.profile.user.username})"
