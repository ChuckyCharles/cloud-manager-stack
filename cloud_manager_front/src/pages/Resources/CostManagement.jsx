import React, { useEffect, useState } from 'react';
import { getAWSDailyCosts, getResourceOptimizationSuggestions, getBudgetStatus } from '../../api/services/costManagementService.ts';
import { subDays, format } from 'date-fns';

const CostManagement = () => {
  const [awsDailyCosts, setAwsDailyCosts] = useState(null);
  const [optimizationSuggestions, setOptimizationSuggestions] = useState([]);
  const [budgetStatuses, setBudgetStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCosts = async () => {
      try {
        const endDate = new Date();
        const startDate = subDays(endDate, 30); // Get costs for the last 30 days
        const dailyCostsData = await getAWSDailyCosts(startDate, endDate);
        setAwsDailyCosts(dailyCostsData);

        const optimizationData = await getResourceOptimizationSuggestions();
        setOptimizationSuggestions(optimizationData);

        const budgetData = await getBudgetStatus();
        setBudgetStatuses(budgetData);

      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCosts();
  }, []);

  if (loading) {
    return <div className="p-4">Loading Infrastructure Costs...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-500">Error loading Infrastructure Costs: {error.message}</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Cost Management</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Cloud Costs (AWS)</h2>
            <p className="text-gray-600 mb-4">
              Track your AWS cloud infrastructure expenses.
            </p>
            {
              awsDailyCosts && awsDailyCosts.results_by_time && awsDailyCosts.results_by_time.length > 0 ? (
                <div className="space-y-2">
                  {awsDailyCosts.results_by_time.map((dailyResult, index) => (
                    <div key={index} className="border rounded-lg p-3">
                      <p className="font-semibold">Date: {dailyResult.time_period_start}</p>
                      <p>Total Cost: {dailyResult.total_cost.amount} {dailyResult.total_cost.unit}</p>
                      {dailyResult.grouped_by && dailyResult.grouped_by.length > 0 && (
                        <div className="ml-2 text-sm text-gray-700">
                          {dailyResult.grouped_by.map((group, groupIndex) => (
                            <p key={groupIndex}>{group.key}: {group.value}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p>No AWS cost data found for the selected period. Ensure your AWS credentials are configured and Cost Explorer has data.</p>
              )
            }
          </div>
          
          <div>
            <h2 className="text-xl font-semibold mb-2">Resource Optimization</h2>
            <p className="text-gray-600 mb-4">Identify cost optimization opportunities.</p>
            {
              optimizationSuggestions.length > 0 ? (
                <div className="space-y-2">
                  {optimizationSuggestions.map((suggestion) => (
                    <div key={suggestion.id} className="border p-3 rounded-lg">
                      <h3 className="font-semibold">Category: {suggestion.category}</h3>
                      <p>Recommendation: {suggestion.recommendation}</p>
                      <p>Estimated Savings: ${suggestion.estimated_savings_usd.toFixed(2)}</p>
                      <p>Priority: {suggestion.priority}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No resource optimization suggestions found.</p>
              )
            }
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-2">Budget Tracking</h2>
            <p className="text-gray-600 mb-4">Monitor budgets and spending alerts.</p>
            {
              budgetStatuses.length > 0 ? (
                <div className="space-y-2">
                  {budgetStatuses.map((budget) => (
                    <div key={budget.id} className="border p-3 rounded-lg">
                      <h3 className="font-semibold">Budget: {budget.name}</h3>
                      <p>Amount: {budget.amount} {budget.unit}</p>
                      <p>Spent: {budget.spent} {budget.unit}</p>
                      <p>Forecasted: {budget.forecasted_spend} {budget.unit}</p>
                      <p>Status: {budget.status}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No budget statuses found.</p>
              )
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default CostManagement; 