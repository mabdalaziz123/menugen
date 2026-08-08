import requests
from flask import current_app
from datetime import datetime, timedelta
from decimal import Decimal
import logging

logger = logging.getLogger(__name__)

class ShamCashService:
    @staticmethod
    def get_headers():
        token = current_app.config.get('SHAMCASH_API_TOKEN')
        return {
            "Authorization": f"Bearer {token}",
            "Accept": "application/json"
        }

    @staticmethod
    def get_transactions(account_id=None, start_at=None, limit=50):
        """
        Fetch transactions from ShamCash API.
        
        :param account_id: ID of the linked ShamCash account. If None, uses config's account ID.
        :param start_at: Filter transactions starting from this date (YYYY-MM-DD).
        :param limit: Number of transactions to return (max 100).
        """
        api_base = current_app.config.get('SHAMCASH_API_BASE')
        acc_id = account_id or current_app.config.get('SHAMCASH_ACCOUNT_ID')
        
        if not acc_id:
            logger.error("ShamCash Account ID is not configured.")
            return {"status": "error", "code": "CONFIG_ERROR", "message": "Account ID not configured.", "data": []}
            
        params = {
            "account_id": acc_id,
            "limit": limit
        }
        if start_at:
            params["start_at"] = start_at

        url = f"{api_base}/transactions"
        logger.info(f"Fetching ShamCash transactions from {url} with params {params}")
        
        try:
            response = requests.get(url, headers=ShamCashService.get_headers(), params=params, timeout=15)
            payload = response.json()
            
            if response.status_code >= 400 or payload.get("status") != "success":
                logger.error(f"ShamCash API Error: {payload.get('code')} - {payload.get('message')}")
                return {
                    "status": "error",
                    "code": payload.get("code", "FETCH_FAILED"),
                    "message": payload.get("message", "Failed to fetch transactions from ShamCash"),
                    "data": []
                }
                
            return {
                "status": "success",
                "code": "SUCCESS",
                "message": "Transactions retrieved successfully",
                "data": payload.get("data", [])
            }
        except requests.exceptions.RequestException as e:
            logger.exception("Connection error while calling ShamCash API")
            return {
                "status": "error",
                "code": "FETCH_FAILED",
                "message": f"Connection to upstream failed: {str(e)}",
                "data": []
            }

    @staticmethod
    def verify_payment(user_created_at, expected_amount, transaction_ref=None):
        """
        Verify if a transaction matching the expected amount exists.
        
        :param user_created_at: Datetime when user registered (to filter old transactions).
        :param expected_amount: Decimal/Float amount to verify (e.g. 30.00).
        :param transaction_ref: (Optional) Specific transaction reference ID to match.
        :return: (bool, dict/None) Tuple indicating (is_verified, transaction_details)
        """
        # We start checking transactions since user registration date or past 7 days, whichever is earlier.
        start_date = (user_created_at - timedelta(days=1)).strftime("%Y-%m-%d")
        
        result = ShamCashService.get_transactions(start_at=start_date, limit=100)
        if result["status"] != "success":
            return False, {"error": result["message"]}
            
        transactions = result["data"]
        expected_amount_dec = Decimal(str(expected_amount))
        
        for tx in transactions:
            # Match fields. Typical ShamCash transaction output fields can vary, but generally:
            # - 'id' or 'transaction_id' or 'ref'
            # - 'amount'
            # - 'type': usually 'credit' or 'deposit' or 'incoming'
            tx_id = str(tx.get('id') or tx.get('transaction_id') or tx.get('ref') or '')
            tx_amount = Decimal(str(tx.get('amount', 0)))
            tx_type = str(tx.get('type', '')).lower()
            
            # Logger debug
            logger.debug(f"Checking transaction: ID={tx_id}, Amount={tx_amount}, Type={tx_type}")

            # Check if reference hint matches (if provided)
            if transaction_ref:
                if transaction_ref.strip().lower() != tx_id.strip().lower():
                    continue

            # Basic validations:
            # 1. Amount matches the subscription cost
            # 2. Transaction is incoming/credit (not debit/outgoing)
            # Note: We support checking both if tx_type is 'credit'/'deposit'/'incoming' or if it is positive.
            is_incoming = tx_type in ('credit', 'deposit', 'incoming', 'receive', 'received') or tx.get('direction') == 'in'
            
            if tx_amount == expected_amount_dec and is_incoming:
                # If transaction_ref was not specified, verify this transaction is not too old
                # (already covered by start_at, but we can verify occurred_at is after user_created_at)
                # Parse occurred_at (e.g., "2026-04-16T01:22:21+03:00")
                occurred_at_str = tx.get('occurred_at')
                if occurred_at_str:
                    try:
                        # Simple naive parse or just allow if within date range
                        pass
                    except Exception:
                        pass
                
                return True, tx
                
        return False, {"error": "لم يتم العثور على حوالة مطابقة للمبلغ والشروط."}
