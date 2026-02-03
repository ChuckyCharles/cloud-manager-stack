import apiClient from '../client';
import { format } from 'date-fns';

export const getAWSDailyCosts = async (startDate: Date, endDate: Date) => {
    try {
        const formattedStartDate = format(startDate, 'yyyy-MM-dd');
        const formattedEndDate = format(endDate, 'yyyy-MM-dd');
        const response = await apiClient.get('/cost-management/aws/daily-costs', {
            params: {
                start_date: formattedStartDate,
                end_date: formattedEndDate,
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching AWS daily costs:', error);
        throw error;
    }
};

export const getResourceOptimizationSuggestions = async () => {
    try {
        const response = await apiClient.get('/cost-management/resource-optimization-suggestions');
        return response.data;
    } catch (error) {
        console.error('Error fetching resource optimization suggestions:', error);
        throw error;
    }
};

export const getBudgetStatus = async () => {
    try {
        const response = await apiClient.get('/cost-management/budget-status');
        return response.data;
    } catch (error) {
        console.error('Error fetching budget status:', error);
        throw error;
    }
};

export const getMonthlyCostSummary = async (month: string) => {
    try {
        const response = await apiClient.get('/cost-management/monthly-summary', {
            params: { month },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching monthly cost summary:', error);
        throw error;
    }
};
