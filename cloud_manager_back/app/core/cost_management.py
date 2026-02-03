import boto3
from botocore.exceptions import ClientError
from typing import List, Dict, Any, Optional, Tuple
import datetime
from app.core.config import settings  # Import settings to get AWS credentials
import asyncio
import calendar

import httpx

class CostClient:
    def __init__(self):
        self.client = self._get_cost_explorer_client()

    def _get_cost_explorer_client(self):
        # Use credentials from in-memory store (set via /aws/credentials) if present, else env/settings
        try:
            from app.core.aws import _aws_credentials
        except Exception:
            _aws_credentials = {}

        aws_access_key_id = _aws_credentials.get('access_key_id') or settings.AWS_ACCESS_KEY_ID
        aws_secret_access_key = _aws_credentials.get('secret_access_key') or settings.AWS_SECRET_ACCESS_KEY
        aws_region = _aws_credentials.get('region') or settings.AWS_REGION

        if not aws_access_key_id or not aws_secret_access_key:
            print("AWS credentials not configured. Set via /aws/credentials or env vars AWS_ACCESS_KEY_ID/AWS_SECRET_ACCESS_KEY.")
            return None

        try:
            return boto3.client(
                'ce',  # Cost Explorer service
                aws_access_key_id=aws_access_key_id,
                aws_secret_access_key=aws_secret_access_key,
                region_name=aws_region
            )
        except ClientError as e:
            print(f"Error initializing Cost Explorer client: {e}")
            return None

    async def get_aws_daily_costs(self, time_period_start: str, time_period_end: str) -> List[Dict]:
        if not self.client:
            print("[DEBUG] Cost Explorer client not available")
            return []
        
        try:
            print(f"[DEBUG] Fetching AWS costs from {time_period_start} to {time_period_end}")
            
            # Try multiple approaches to get real cost data
            response = None
            
            # Approach 1: Try monthly granularity first (more reliable for current month)
            try:
                print(f"[DEBUG] Trying monthly granularity for {time_period_start} to {time_period_end}")
                response = self.client.get_cost_and_usage(
                    TimePeriod={
                        'Start': time_period_start,
                        'End': time_period_end
                    },
                    Granularity='MONTHLY',
                    Metrics=['UnblendedCost'],
                    GroupBy=[
                        {'Type': 'DIMENSION', 'Key': 'SERVICE'}
                    ]
                )
                print(f"[DEBUG] Monthly response: {response}")
            except Exception as e:
                print(f"[DEBUG] Monthly approach failed: {e}")
            
            # Approach 2: If monthly fails or returns no data, try daily
            if not response or not response.get('ResultsByTime'):
                try:
                    print(f"[DEBUG] Trying daily granularity for {time_period_start} to {time_period_end}")
                    response = self.client.get_cost_and_usage(
                        TimePeriod={
                            'Start': time_period_start,
                            'End': time_period_end
                        },
                        Granularity='DAILY',
                        Metrics=['UnblendedCost'],
                        GroupBy=[
                            {'Type': 'DIMENSION', 'Key': 'SERVICE'}
                        ]
                    )
                    print(f"[DEBUG] Daily response: {response}")
                except Exception as e:
                    print(f"[DEBUG] Daily approach failed: {e}")
            
            # Approach 3: If still no data, try with a broader date range (current month + next month)
            if not response or not response.get('ResultsByTime'):
                try:
                    from datetime import datetime, timedelta
                    start_date = datetime.strptime(time_period_start, '%Y-%m-%d')
                    end_date = datetime.strptime(time_period_end, '%Y-%m-%d')
                    
                    # Extend the end date to next month to capture current month costs
                    extended_end = end_date + timedelta(days=30)
                    extended_end_str = extended_end.strftime('%Y-%m-%d')
                    
                    print(f"[DEBUG] Trying extended date range: {time_period_start} to {extended_end_str}")
                    response = self.client.get_cost_and_usage(
                        TimePeriod={
                            'Start': time_period_start,
                            'End': extended_end_str
                        },
                        Granularity='MONTHLY',
                        Metrics=['UnblendedCost'],
                        GroupBy=[
                            {'Type': 'DIMENSION', 'Key': 'SERVICE'}
                        ]
                    )
                    print(f"[DEBUG] Extended response: {response}")
                except Exception as e:
                    print(f"[DEBUG] Extended approach failed: {e}")
            
            if not response or not response.get('ResultsByTime'):
                print("[DEBUG] All approaches failed, returning empty results")
                return []
            
            formatted_results = []
            for result_by_time in response.get('ResultsByTime', []):
                # Calculate total from grouped services (this is more reliable than API total)
                total_amount = 0.0
                grouped_by = []
                
                for group in result_by_time.get('Groups', []):
                    key_list = group.get('Keys', [])
                    key = key_list[0] if key_list else "N/A Service"

                    if key and '$' in key:
                        key = key.split('$')[1].strip()

                    metrics_data = group.get('Metrics', {})
                    unblended_cost_metric = metrics_data.get('UnblendedCost', {})
                    value = float(unblended_cost_metric.get('Amount', '0.0'))
                    
                    # Add to total
                    total_amount += value

                    # Only include services with actual costs
                    if value > 0:
                        grouped_by.append({
                            "key": key,
                            "value": str(round(value, 4))
                        })
                
                # Log the actual data we're getting from AWS
                time_period = result_by_time.get('TimePeriod', {})
                start_date = time_period.get('Start', '')
                print(f"[DEBUG] Processing period {start_date}: calculated_total=${total_amount:.4f}")
                
                # Check if this is current month with no data (AWS Cost Explorer delay)
                from datetime import datetime
                current_date = datetime.now()
                period_date = datetime.strptime(start_date, '%Y-%m-%d')
                
                # If it's current month and we have very small amounts, it's likely a data delay
                if (period_date.year == current_date.year and 
                    period_date.month == current_date.month and 
                    abs(total_amount) < 0.01):
                    print(f"[DEBUG] Current month data delay detected for {start_date} - AWS Cost Explorer may have 24-48 hour delays")
                
                # Use calculated total (more reliable than API total)
                total_cost = {
                    "amount": str(round(total_amount, 4)),
                    "unit": "USD"
                }
                
                formatted_results.append({
                    "time_period_start": result_by_time.get('TimePeriod', {}).get('Start'),
                    "time_period_end": result_by_time.get('TimePeriod', {}).get('End'),
                    "total_cost": total_cost,
                    "grouped_by": grouped_by
                })
            return formatted_results

        except ClientError as e:
            print(f"Error fetching AWS daily costs: {e}")
            return []
        except Exception as e:
            print(f"An unexpected error occurred: {e}")
            return []

    async def get_resource_optimization_suggestions(self) -> List[Dict]:
        # Simulate fetching resource optimization suggestions
        await asyncio.sleep(0.1)
        return [
            {
                "id": "opt-001",
                "category": "EC2",
                "recommendation": "Downsize unused EC2 instances",
                "estimated_savings_usd": 150.75,
                "priority": "High"
            },
            {
                "id": "opt-002",
                "category": "S3",
                "recommendation": "Transition infrequent access S3 data to Glacier",
                "estimated_savings_usd": 50.20,
                "priority": "Medium"
            },
            {
                "id": "opt-003",
                "category": "RDS",
                "recommendation": "Delete idle RDS instances",
                "estimated_savings_usd": 200.00,
                "priority": "High"
            }
        ]

    async def get_budget_status(self) -> List[Dict]:
        # Simulate fetching budget status
        await asyncio.sleep(0.1)
        return [
            {
                "id": "bgt-001",
                "name": "Monthly Cloud Spend",
                "amount": 1000.00,
                "spent": 750.50,
                "forecasted_spend": 900.00,
                "unit": "USD",
                "status": "OK"
            },
            {
                "id": "bgt-002",
                "name": "Development Environment",
                "amount": 500.00,
                "spent": 480.00,
                "forecasted_spend": 550.00,
                "unit": "USD",
                "status": "ALERT"
            }
        ]

    def _month_range(self, month: str) -> Tuple[str, str]:
        """Return (start_date, end_date_exclusive) for a YYYY-MM month as ISO yyyy-mm-dd."""
        year_str, month_str = month.split('-')
        year = int(year_str)
        mon = int(month_str)
        start = datetime.date(year, mon, 1)
        last_day = calendar.monthrange(year, mon)[1]
        end_inclusive = datetime.date(year, mon, last_day)
        end_exclusive = end_inclusive + datetime.timedelta(days=1)
        return start.isoformat(), end_exclusive.isoformat()

    async def get_aws_month_total(self, month: str) -> Optional[Dict[str, str]]:
        """Return AWS month total cost as {'amount': 'x', 'unit': 'USD'} or None if unavailable."""
        start, end_exclusive = self._month_range(month)
        results = await self.get_aws_daily_costs(start, end_exclusive)
        if not results:
            return None
        total = 0.0
        for period in results:
            try:
                total += float(period.get('total_cost', {}).get('amount', '0') or 0)
            except Exception:
                pass
        return {"amount": str(round(total, 4)), "unit": "USD"}

    async def get_azure_month_total(self, month: str) -> Tuple[Optional[Dict[str, str]], Optional[str]]:
        """Return Azure month total cost using Cost Management Query API.
        Returns (metric, error).
        """
        try:
            from azure.identity import ClientSecretCredential
            from app.core.azure import _azure_credentials  # shared in-memory credential store
        except Exception as e:
            return None, f"Azure dependencies not available: {e}"

        sub_id = _azure_credentials.get('subscription_id') or settings.AZURE_SUBSCRIPTION_ID
        client_id = _azure_credentials.get('client_id') or settings.AZURE_CLIENT_ID
        client_secret = _azure_credentials.get('client_secret') or settings.AZURE_CLIENT_SECRET
        tenant_id = _azure_credentials.get('tenant_id') or settings.AZURE_TENANT_ID

        if not (sub_id and client_id and client_secret and tenant_id):
            return None, "Azure credentials not configured"

        start, end_exclusive = self._month_range(month)
        # Azure expects ISO datetime strings
        start_dt = f"{start}T00:00:00Z"
        end_dt = f"{end_exclusive}T00:00:00Z"

        try:
            cred = ClientSecretCredential(tenant_id=tenant_id, client_id=client_id, client_secret=client_secret)
            token = cred.get_token("https://management.azure.com/.default").token

            url = f"https://management.azure.com/subscriptions/{sub_id}/providers/Microsoft.CostManagement/query?api-version=2023-03-01"
            body = {
                "type": "ActualCost",
                "timeframe": "Custom",
                "timePeriod": {"from": start_dt, "to": end_dt},
                "dataset": {
                    "granularity": "Monthly",
                    "aggregation": {
                        "totalCost": {"name": "Cost", "function": "Sum"}
                    }
                }
            }

            async with httpx.AsyncClient(timeout=30.0) as client:
                resp = await client.post(url, headers={"Authorization": f"Bearer {token}"}, json=body)
                if resp.status_code >= 400:
                    return None, f"Azure cost query failed ({resp.status_code}): {resp.text}"

                data = resp.json()
                props = data.get('properties', {})
                columns = [c.get('name') for c in props.get('columns', [])]
                rows = props.get('rows', [])

                if not rows:
                    return {"amount": "0.0", "unit": "USD"}, None

                # Find cost column
                cost_idx = None
                currency_idx = None
                for i, name in enumerate(columns):
                    if isinstance(name, str) and name.lower() == 'cost':
                        cost_idx = i
                    if isinstance(name, str) and name.lower() == 'currency':
                        currency_idx = i

                if cost_idx is None:
                    # Fallback: assume first column
                    cost_idx = 0

                total = 0.0
                currency = 'USD'
                for row in rows:
                    try:
                        total += float(row[cost_idx] or 0)
                    except Exception:
                        pass
                    if currency_idx is not None:
                        try:
                            currency = str(row[currency_idx] or currency)
                        except Exception:
                            pass

                return {"amount": str(round(total, 4)), "unit": currency}, None
        except Exception as e:
            return None, str(e)

    async def get_gcp_month_total(self, month: str) -> Tuple[Optional[Dict[str, str]], Optional[str]]:
        """Return GCP month total cost.
        GCP does not expose spend directly via Cloud Billing API; this expects a BigQuery billing export.
        Configure env vars:
          - GCP_BILLING_EXPORT_PROJECT
          - GCP_BILLING_EXPORT_DATASET
          - GCP_BILLING_EXPORT_TABLE
        Returns (metric, error).
        """
        project = getattr(settings, 'GCP_BILLING_EXPORT_PROJECT', None)
        dataset = getattr(settings, 'GCP_BILLING_EXPORT_DATASET', None)
        table = getattr(settings, 'GCP_BILLING_EXPORT_TABLE', None)

        if not (project and dataset and table):
            return None, "GCP billing export not configured"

        try:
            from google.oauth2 import service_account
            from google.auth.transport.requests import Request
        except Exception as e:
            return None, f"GCP auth libraries not available: {e}"

        start, end_exclusive = self._month_range(month)
        start_ts = f"{start}T00:00:00Z"
        end_ts = f"{end_exclusive}T00:00:00Z"

        # Note: Billing export schema uses `cost` and `usage_start_time` in the standard export.
        sql = (
            f"SELECT SUM(cost) AS total_cost, ANY_VALUE(currency) AS currency "
            f"FROM `{project}.{dataset}.{table}` "
            f"WHERE usage_start_time >= TIMESTAMP('{start_ts}') "
            f"AND usage_start_time < TIMESTAMP('{end_ts}')"
        )

        try:
            if not settings.GCP_CREDENTIALS_PATH:
                return None, "GCP_CREDENTIALS_PATH not configured for BigQuery access"

            creds = service_account.Credentials.from_service_account_file(
                settings.GCP_CREDENTIALS_PATH,
                scopes=['https://www.googleapis.com/auth/bigquery']
            )
            creds.refresh(Request())
            token = creds.token

            url = f"https://bigquery.googleapis.com/bigquery/v2/projects/{project}/queries"
            body = {"query": sql, "useLegacySql": False}

            async with httpx.AsyncClient(timeout=30.0) as client:
                resp = await client.post(url, headers={"Authorization": f"Bearer {token}"}, json=body)
                if resp.status_code >= 400:
                    return None, f"BigQuery query failed ({resp.status_code}): {resp.text}"

                data = resp.json()
                rows = data.get('rows') or []
                if not rows:
                    return {"amount": "0.0", "unit": "USD"}, None

                # BigQuery v2 rows are [{f:[{v:...}, ...]}]
                fields = rows[0].get('f', [])
                total_cost = float(fields[0].get('v') or 0)
                currency = str(fields[1].get('v') or 'USD') if len(fields) > 1 else 'USD'
                return {"amount": str(round(total_cost, 4)), "unit": currency}, None
        except Exception as e:
            return None, str(e)

    async def get_multicloud_monthly_summary(self, month: str) -> Dict[str, Any]:
        """Return provider totals + overall total for a given month."""
        providers: Dict[str, Any] = {}
        total = 0.0
        unit = 'USD'

        aws_metric = await self.get_aws_month_total(month)
        if aws_metric:
            providers['aws'] = {"provider": "aws", "connected": True, "total_cost": aws_metric, "error": None}
            try:
                total += float(aws_metric.get('amount') or 0)
                unit = aws_metric.get('unit') or unit
            except Exception:
                pass
        else:
            providers['aws'] = {"provider": "aws", "connected": False, "total_cost": None, "error": "AWS credentials not configured or no cost data"}

        azure_metric, azure_err = await self.get_azure_month_total(month)
        if azure_metric and not azure_err:
            providers['azure'] = {"provider": "azure", "connected": True, "total_cost": azure_metric, "error": None}
            try:
                total += float(azure_metric.get('amount') or 0)
            except Exception:
                pass
        else:
            providers['azure'] = {"provider": "azure", "connected": False, "total_cost": None, "error": azure_err}

        gcp_metric, gcp_err = await self.get_gcp_month_total(month)
        if gcp_metric and not gcp_err:
            providers['gcp'] = {"provider": "gcp", "connected": True, "total_cost": gcp_metric, "error": None}
            try:
                total += float(gcp_metric.get('amount') or 0)
            except Exception:
                pass
        else:
            providers['gcp'] = {"provider": "gcp", "connected": False, "total_cost": None, "error": gcp_err}

        return {
            "month": month,
            "total_cost": {"amount": str(round(total, 4)), "unit": unit},
            "providers": providers,
        }
