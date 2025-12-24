from rest_framework import serializers
from .models import Profile, Transaction, Withdrawal

class ProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    is_staff = serializers.BooleanField(source="user.is_staff", read_only=True)
    is_superuser = serializers.BooleanField(source="user.is_superuser", read_only=True)
    class Meta:
        model = Profile
        fields = ["username","is_staff","is_superuser","balance","kyc_status","kyc_full_name","kyc_id_type","kyc_id_number","kyc_document"]

class KYCUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ["kyc_full_name","kyc_id_type","kyc_id_number","kyc_document"]

class WithdrawalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Withdrawal
        fields = "__all__"
        read_only_fields = ["status","profile","requested_at","payout_id"]

class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = ["id", "tx_type", "amount", "note", "created_at"]
        read_only_fields = ["id", "created_at"]
