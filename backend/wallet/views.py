# Create your views here.
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework import status
from .models import Profile, Transaction, Withdrawal
from .serializers import ProfileSerializer, KYCUpdateSerializer, WithdrawalSerializer
from decimal import Decimal

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def profile_view(request):
    profile = request.user.profile
    return Response(ProfileSerializer(profile).data)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_balance(request):
    profile = request.user.profile
    return Response({"balance": float(profile.balance)})

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_transactions(request):
    profile = request.user.profile
    transactions = profile.transactions.all().order_by('-created_at')
    from .serializers import TransactionSerializer
    return Response({"transactions": TransactionSerializer(transactions, many=True).data})

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def update_kyc(request):
    profile = request.user.profile
    serializer = KYCUpdateSerializer(profile, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        profile.kyc_status = "pending"
        profile.save()
        return Response({"message":"KYC submitted, waiting for admin approval"})
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(["GET"])
@permission_classes([IsAdminUser])
def list_kyc_pending(request):
    qs = Profile.objects.filter(kyc_status="pending")
    data = ProfileSerializer(qs,many=True).data
    return Response(data)

@api_view(["POST"])
@permission_classes([IsAdminUser])
def approve_kyc(request, profile_id):
    try:
        prof = Profile.objects.get(pk=profile_id)
    except Profile.DoesNotExist:
        return Response({"error":"Not found"}, status=404)
    prof.kyc_status = "approved"
    prof.save()
    return Response({"message":"Approved"})

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def request_withdrawal(request):
    profile = request.user.profile
    amount = Decimal(request.data.get("amount","0"))
    if amount <= 0:
        return Response({"error":"Invalid amount"}, status=400)
    if amount > profile.balance:
        return Response({"error":"Insufficient balance"}, status=400)
    # create withdrawal request
    w = Withdrawal.objects.create(profile=profile, amount=amount)
    # mark debit transaction (optional: only mark when paid by admin)
    Transaction.objects.create(profile=profile, tx_type="debit", amount=amount, note=f"Withdrawal request {w.id}")
    profile.balance -= amount
    profile.save()
    return Response({"message":"Withdrawal requested", "withdrawal_id":str(w.id)})

@api_view(["POST"])
@permission_classes([IsAdminUser])
def mark_withdrawal_paid(request, withdrawal_id):
    from .models import Withdrawal

    try:
        wd = Withdrawal.objects.get(id=withdrawal_id)
    except Withdrawal.DoesNotExist:
        return Response({"error": "Withdrawal not found"}, status=404)

    wd.status = "paid"
    wd.payout_id = request.data.get("payout_id", "manual-payment")
    wd.save()

    return Response({"message": "Withdrawal marked as paid"})

@api_view(["POST"])
@permission_classes([IsAdminUser])
def verify_game_id(request, profile_id):
    try:
        profile = Profile.objects.get(id=profile_id)
        profile.game_id_verified = True
        profile.save()
        return Response({"message": "Game ID verified"}, status=200)
    except Profile.DoesNotExist:
        return Response({"error": "Profile not found"}, status=404)
