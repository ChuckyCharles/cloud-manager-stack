import boto3
from botocore.exceptions import ClientError
from typing import List, Dict, Any
import datetime
from app.core.config import settings # Import settings to get AWS credentials
import asyncio

class CostClient:
    def __init__(self):
        self.client = self._get_cost_explorer_client()

    def _get_cost_explorer_client(self):
        # Use credentials from settings or environment variables
        aws_access_key_id = settings.AWS_ACCESS_KEY_ID
        aws_secret_access_key = settings.AWS_SECRET_ACCESS_KEY
        aws_region = settings.AWS_REGION

        if not aws_access_key_id or not aws_secret_access_key:
            print("AWS credentials not found in settings. Make sure AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY are set in .env or environment variables.")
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