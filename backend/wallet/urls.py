from django.urls import path
from . import views

urlpatterns = [
    # Profile and balance
    path("profile/", views.profile_view),
    path("balance/", views.get_balance),
    path("transactions/", views.get_transactions),
    
    # Game ID verification
    path("verify-game-id/<int:profile_id>/", views.verify_game_id),
    
    # KYC
    path("kyc/", views.update_kyc),
    path("kyc/pending/", views.list_kyc_pending),
    path("kyc/approve/<int:profile_id>/", views.approve_kyc),
    
    # Withdrawals
    path("withdraw/request/", views.request_withdrawal),
    path("withdraw/mark_paid/<uuid:withdrawal_id>/", views.mark_withdrawal_paid),
]
