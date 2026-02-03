import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getAWSDailyCosts,
  getMonthlyCostSummary,
  getResourceOptimizationSuggestions,
  getBudgetStatus,
} from '../../api/services/costManagementService.ts';
import { subMonths, format } from 'date-fns';
import {
  FaAws,
  FaMicrosoft,
  FaGoogle,
  FaChartLine,
  FaDollarSign,
  FaExclamationTriangle,
  FaCheckCircle,
  FaInfoCircle,
  FaArrowUp,
  FaArrowDown,
  FaCloud,
} from 'react-icons/fa';

const CostManagement = () => {
  const navigate = useNavigate();
  const [awsDailyCosts, setAwsDailyCosts] = useState(null);
  const [monthlySummary, setMonthlySummary] = useState(null);
  const [optimizationSuggestions, setOptimizationSuggestions] = useState([]);
  const [budgetStatuses, setBudgetStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));

  const monthOptions = useMemo(() => {
    const base = new Date();
    return Array.from({ length: 6 }).map((_, idx) => {
      const d = subMonths(base, idx);
      return {
        value: format(d, 'yyyy-MM'),
        label: format(d, 'MMMM yyyy'),
      };
    });
  }, []);

  useEffect(() => {
    const fetchCosts = async () => {
      try {
        setLoading(true);
        
        // Use the selected month instead of current date
        const [year, month] = selectedMonth.split('-');
        const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
        const endDate = new Date(parseInt(year), parseInt(month), 0); // Last day of the month
        
        const [dailyCostsData, monthSummary, optimizationData, budgetData] = await Promise.all([
          getAWSDailyCosts(startDate, endDate),
          getMonthlyCostSummary(selectedMonth),
          getResourceOptimizationSuggestions(),
          getBudgetStatus(),
        ]);

        setAwsDailyCosts(dailyCostsData);
        setMonthlySummary(monthSummary);
        setOptimizationSuggestions(optimizationData);
        setBudgetStatuses(budgetData);

      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCosts();
  }, [selectedMonth]);

  const formatCurrency = (amount, unit = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: unit,
      minimumFractionDigits: 2,
      maximumFractionDigits: 4
    }).format(amount);
  };

  const getAwsTotalCost = () => {
    if (!awsDailyCosts?.results_by_time) return 0;
    return awsDailyCosts.results_by_time.reduce((total, day) => {
      return total + parseFloat(day.total_cost?.amount || 0);
    }, 0);
  };

  const getProvider = (key) => monthlySummary?.providers?.[key] || null;

  const getProviderAmount = (key) => {
    const p = getProvider(key);
    if (!p?.connected || !p?.total_cost?.amount) return null;
    return parseFloat(p.total_cost.amount || 0);
  };

  const getCommonTotal = () => {
    if (!monthlySummary?.total_cost?.amount) return 0;
    return parseFloat(monthlySummary.total_cost.amount || 0);
  };

  const getCommonUnit = () => monthlySummary?.total_cost?.unit || 'USD';

  const getSelectedMonthDays = () => {
    const [year, month] = selectedMonth.split('-');
    return new Date(parseInt(year), parseInt(month), 0).getDate();
  };

  const getCostTrend = () => {
    if (!awsDailyCosts?.results_by_time || awsDailyCosts.results_by_time.length < 2) return 0;
    const costs = awsDailyCosts.results_by_time.map(day => parseFloat(day.total_cost?.amount || 0));
    const firstHalf = costs.slice(0, Math.floor(costs.length / 2));
    const secondHalf = costs.slice(Math.floor(costs.length / 2));
    const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
    
    // Avoid division by zero
    if (firstAvg === 0) return 0;
    const trend = ((secondAvg - firstAvg) / firstAvg) * 100;
    
    // Return 0 if trend is NaN or infinite
    return isNaN(trend) || !isFinite(trend) ? 0 : trend;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-lg text-gray-600">Loading cost data...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-center">
              <FaExclamationTriangle className="h-5 w-5 text-red-400 mr-3" />
              <div>
                <h3 className="text-lg font-medium text-red-800">Error Loading Cost Data</h3>
                <p className="text-red-600 mt-1">{error.message}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white shadow-xl">
            <div className="flex items-center justify-between">
          <div>
                <h1 className="text-4xl font-bold mb-2">Cost Management</h1>
                <p className="text-xl text-blue-100">Monitor and optimize your cloud spending across all providers</p>
              </div>
              <div className="hidden md:block">
                <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold">{formatCurrency(getCommonTotal(), getCommonUnit())}</p>
                      <p className="text-sm text-blue-100">Common Multi-Cloud Cost</p>
                        </div>
                    <div className="w-px h-12 bg-white/30"></div>
                    <div className="text-center">
                      <p className="text-2xl font-bold">{selectedMonth}</p>
                      <p className="text-sm text-blue-100">Month</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Month Selector */}
        <div className="mb-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <label className="text-lg font-semibold text-gray-700">Select Month:</label>
                <div className="flex space-x-2">
                  {monthOptions.map((month) => (
                    <button
                      key={month.value}
                      onClick={() => setSelectedMonth(month.value)}
                      className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                        selectedMonth === month.value
                          ? 'bg-blue-600 text-white shadow-lg'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {month.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="text-sm text-gray-500">
                Showing costs for {selectedMonth}
                {selectedMonth === format(new Date(), 'yyyy-MM') && (
                  <span className="ml-2 text-orange-600 font-medium">
                    (Current month - provider billing systems may have reporting delays)
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Cost Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* AWS Costs */}
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl shadow-lg border border-orange-200 p-6 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className="p-3 bg-orange-200 rounded-xl shadow-md">
                    <FaAws className="h-8 w-8 text-orange-600" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-xl font-bold text-orange-900">AWS</h3>
                    <p className="text-sm text-orange-600 font-medium">Amazon Web Services</p>
                  </div>
                </div>
                <div className="text-right">
                  {getProvider('aws')?.connected ? (
                    <>
                      <p className="text-3xl font-bold text-orange-900">
                        {formatCurrency(getProviderAmount('aws') ?? getAwsTotalCost())}
                      </p>
                      <p className="text-sm text-orange-600 font-medium">Total Cost</p>
                    </>
                  ) : (
                    <>
                      <p className="text-3xl font-bold text-orange-400">$0.00</p>
                      <p className="text-sm text-orange-600 font-medium">Not Connected</p>
                    </>
                  )}
                </div>
              </div>
            {getProvider('aws')?.connected ? (
              awsDailyCosts?.results_by_time && awsDailyCosts.results_by_time.length > 0 && (
                <div className="bg-white/50 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-orange-700 font-medium">Trend</span>
                    <div className="flex items-center">
                      {getCostTrend() > 0 ? (
                        <span className="text-red-600 flex items-center font-semibold">
                          <FaArrowUp className="h-4 w-4 mr-1" />
                          +{getCostTrend().toFixed(1)}%
                        </span>
                      ) : (
                        <span className="text-green-600 flex items-center font-semibold">
                          <FaArrowDown className="h-4 w-4 mr-1" />
                          {Math.abs(getCostTrend()).toFixed(1)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            ) : (
              <div className="bg-white/50 rounded-lg p-3 space-y-2">
                <button
                  type="button"
                  onClick={() => navigate('/public-cloud/aws')}
                  className="w-full text-sm text-orange-700 hover:text-orange-900 font-semibold bg-orange-100 hover:bg-orange-200 rounded-lg py-2 px-4 transition-colors duration-200"
                >
                  Connect AWS Account
                </button>
                {getProvider('aws')?.error && (
                  <div className="text-xs text-orange-700">
                    {String(getProvider('aws')?.error).slice(0, 160)}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Azure Costs */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl shadow-lg border border-blue-200 p-6 hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <div className="p-3 bg-blue-200 rounded-xl shadow-md">
                  <FaMicrosoft className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-xl font-bold text-blue-900">Azure</h3>
                  <p className="text-sm text-blue-600 font-medium">Microsoft Azure</p>
                </div>
              </div>
              <div className="text-right">
                {getProvider('azure')?.connected ? (
                  <>
                    <p className="text-3xl font-bold text-blue-900">
                      {formatCurrency(getProviderAmount('azure') || 0, getProvider('azure')?.total_cost?.unit || 'USD')}
                    </p>
                    <p className="text-sm text-blue-600 font-medium">Total Cost</p>
                  </>
                ) : (
                  <>
                    <p className="text-3xl font-bold text-blue-400">$0.00</p>
                    <p className="text-sm text-blue-600 font-medium">Not Connected</p>
                  </>
                )}
              </div>
            </div>
            <div className="bg-white/50 rounded-lg p-3 space-y-2">
              {!getProvider('azure')?.connected && (
                <button
                  type="button"
                  onClick={() => navigate('/public-cloud/azure')}
                  className="w-full text-sm text-blue-700 hover:text-blue-900 font-semibold bg-blue-100 hover:bg-blue-200 rounded-lg py-2 px-4 transition-colors duration-200"
                >
                  Connect Azure Account
                </button>
              )}
              {getProvider('azure')?.error && (
                <div className="text-xs text-blue-700">
                  {String(getProvider('azure')?.error).slice(0, 160)}
                </div>
              )}
            </div>
          </div>

          {/* GCP Costs */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl shadow-lg border border-green-200 p-6 hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <div className="p-3 bg-green-200 rounded-xl shadow-md">
                  <FaGoogle className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-xl font-bold text-green-900">GCP</h3>
                  <p className="text-sm text-green-600 font-medium">Google Cloud Platform</p>
                </div>
              </div>
              <div className="text-right">
                {getProvider('gcp')?.connected ? (
                  <>
                    <p className="text-3xl font-bold text-green-900">
                      {formatCurrency(getProviderAmount('gcp') || 0, getProvider('gcp')?.total_cost?.unit || 'USD')}
                    </p>
                    <p className="text-sm text-green-600 font-medium">Total Cost</p>
                  </>
                ) : (
                  <>
                    <p className="text-3xl font-bold text-green-400">$0.00</p>
                    <p className="text-sm text-green-600 font-medium">Not Connected</p>
                  </>
                )}
              </div>
            </div>
            <div className="bg-white/50 rounded-lg p-3 space-y-2">
              {!getProvider('gcp')?.connected && (
                <button
                  type="button"
                  onClick={() => navigate('/public-cloud/gcp')}
                  className="w-full text-sm text-green-700 hover:text-green-900 font-semibold bg-green-100 hover:bg-green-200 rounded-lg py-2 px-4 transition-colors duration-200"
                >
                  Connect GCP Account
                </button>
              )}
              {getProvider('gcp')?.error && (
                <div className="text-xs text-green-700">
                  {String(getProvider('gcp')?.error).slice(0, 160)}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* AWS Cost Summary */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <FaAws className="h-5 w-5 text-orange-600 mr-3" />
                <h2 className="text-xl font-semibold text-gray-900">AWS Cost Summary</h2>
              </div>
              <div className="flex items-center space-x-2">
                {getProvider('aws')?.connected ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <FaCheckCircle className="h-3 w-3 mr-1" />
                    Connected
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    <FaInfoCircle className="h-3 w-3 mr-1" />
                    Not Connected
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div className="p-6">
            {awsDailyCosts && awsDailyCosts.results_by_time && awsDailyCosts.results_by_time.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Total Cost Card */}
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 border border-orange-200">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-orange-200 rounded-lg">
                      <FaDollarSign className="h-6 w-6 text-orange-600" />
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-orange-600">Total Cost</p>
                      <p className="text-2xl font-bold text-orange-900">{formatCurrency(getProviderAmount('aws') ?? getAwsTotalCost())}</p>
                    </div>
                  </div>
                  <div className="flex items-center text-sm">
                    <span className="text-orange-600 font-medium">Period: {getSelectedMonthDays()} days</span>
                  </div>
                </div>

                {/* Average Daily Cost */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-blue-200 rounded-lg">
                      <FaChartLine className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-blue-600">Daily Average</p>
                      <p className="text-2xl font-bold text-blue-900">
                        {formatCurrency((getProviderAmount('aws') ?? getAwsTotalCost()) / getSelectedMonthDays())}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center text-sm">
                    <span className="text-blue-600 font-medium">Per day</span>
                  </div>
                </div>

                {/* Cost Trend */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-green-200 rounded-lg">
                      {getCostTrend() > 0 ? (
                        <FaArrowUp className="h-6 w-6 text-green-600" />
                      ) : (
                        <FaArrowDown className="h-6 w-6 text-green-600" />
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-green-600">Trend</p>
                      <p className={`text-2xl font-bold ${getCostTrend() > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {getCostTrend() > 0 ? '+' : ''}{getCostTrend().toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center text-sm">
                    <span className="text-green-600 font-medium">vs previous period</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-8 border border-gray-200">
                  <FaInfoCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No AWS Cost Data Available</h3>
                  <p className="text-gray-500 mb-4 max-w-md mx-auto">
                    Ensure your AWS credentials are configured and Cost Explorer has data for the selected period.
                  </p>
                  {selectedMonth === format(new Date(), 'yyyy-MM') && (
                    <p className="text-orange-600 mb-6 text-sm max-w-md mx-auto">
                      Note: Provider billing systems may have delays for current month data.
                    </p>
                  )}
                  <button 
                    onClick={() => window.location.reload()} 
                    className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-lg transition-all duration-200"
                  >
                    <FaCloud className="h-4 w-4 mr-2" />
                    Refresh Data
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Resource Optimization & Budget Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Resource Optimization */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Resource Optimization</h2>
            </div>
            <div className="p-6">
              {optimizationSuggestions.length > 0 ? (
                <div className="space-y-4">
                  {optimizationSuggestions.slice(0, 5).map((suggestion, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-1">{suggestion.category}</h3>
                          <p className="text-sm text-gray-600 mb-2">{suggestion.recommendation}</p>
                          <div className="flex items-center space-x-4">
                            <span className="text-sm font-medium text-green-600">
                              Save: {formatCurrency(suggestion.estimated_savings_usd)}
                            </span>
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              suggestion.priority === 'High' ? 'bg-red-100 text-red-800' :
                              suggestion.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {suggestion.priority}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FaCloud className="h-8 w-8 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500">No optimization suggestions available</p>
                </div>
              )}
            </div>
          </div>

          {/* Budget Status */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Budget Tracking</h2>
            </div>
            <div className="p-6">
              {budgetStatuses.length > 0 ? (
                <div className="space-y-4">
                  {budgetStatuses.slice(0, 5).map((budget, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-gray-900">{budget.name}</h3>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          budget.status === 'ALERT' ? 'bg-red-100 text-red-800' :
                          budget.status === 'FORECASTED' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {budget.status}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Budget:</span>
                          <span className="font-medium">{formatCurrency(budget.amount, budget.unit)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Spent:</span>
                          <span className="font-medium">{formatCurrency(budget.spent, budget.unit)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Forecasted:</span>
                          <span className="font-medium">{formatCurrency(budget.forecasted_spend, budget.unit)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FaDollarSign className="h-8 w-8 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500">No budget information available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CostManagement; 