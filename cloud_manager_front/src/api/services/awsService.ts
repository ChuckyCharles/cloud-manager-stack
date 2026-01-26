import apiClient from '../client';

export interface AWSCredentials {
    access_key_id: string;
    secret_access_key: string;
    region: string;
}

export interface EC2Instance {
    id: string;
    type: string;
    state: string;
    launch_time: string;
    tags: Array<{ Key: string; Value: string }>;
}

export interface EC2Image {
    ImageId: string;
    Name: string;
    Description?: string;
    CreationDate: string;
    State: string;
    Architecture: string;
    PlatformDetails?: string;
    UsageOperation?: string;
    OwnerId: string;
    OS?: string;
    OSFamily?: string;
}

export interface InstanceType {
    type: string;
    name: string;
    vcpus: number;
    memory: number;
    category: string;
    description: string;
}

export interface RDSInstanceClass {
    instance_class: string;
    name: string;
    vcpus: number;
    memory: number;
    category: string;
    description: string;
}

export interface RDSEngine {
    engine: string;
    name: string;
    version: string;
    description: string;
}

export interface S3Bucket {
    name: string;
    creation_date: string;
    region: string;
}

export interface RDSInstance {
    id: string;
    engine: string;
    status: string;
    size: string;
    storage: number;
}

export interface LambdaFunction {
    name: string;
    runtime: string;
    memory_size: number;
    timeout: number;
    last_modified: string;
}

export interface CloudWatchMetric {
    timestamp: string;
    average: number;
    unit: string;
    period: number;
}

export interface VPC {
    id: string;
    state: string;
    cidr_block: string;
}

export interface AWSResourceDiscovery {
    ec2_instances: EC2Instance[];
    s3_buckets: S3Bucket[];
    rds_instances: RDSInstance[];
    lambda_functions: LambdaFunction[];
    cloudwatch_metrics: CloudWatchMetric[];
}

export interface EC2LaunchRequest {
    image_id: string;
    instance_type: string;
    min_count?: number;
    max_count?: number;
    key_name?: string;
}

export interface S3BucketCreateRequest {
    bucket_name: string;
    region?: string;
}

export interface RDSCreateDatabaseRequest {
    db_instance_identifier: string;
    db_instance_class: string;
    engine: string;
    master_username: string;
    master_user_password: string;
    allocated_storage: number;
}

export interface S3AccessPolicyRequest {
    bucket_name: string;
    policy: string;
}

export interface S3DeleteObjectRequest {
    bucket_name: string;
    object_name: string;
}

export const awsService = {
    // Set AWS credentials
    async setCredentials(credentials: AWSCredentials) {
        const response = await apiClient.post('/aws/credentials', credentials);
        return response.data;
    },

    // Discover all AWS resources
    async discoverResources() {
        const response = await apiClient.get('/aws/discover-resources');
        return response.data as AWSResourceDiscovery;
    },

    // Get EC2 instances
    async getEC2Instances() {
        const response = await apiClient.get('/aws/ec2/instances');
        return response.data as EC2Instance[];
    },

    // Get S3 buckets
    async getS3Buckets() {
        const response = await apiClient.get('/aws/s3/buckets');
        return response.data as S3Bucket[];
    },

    // Get EC2 Images
    async getEC2Images() {
        const response = await apiClient.get('/aws/ec2/images');
        return response.data as EC2Image[];
    },

    // Get Instance Types
    async getInstanceTypes() {
        const response = await apiClient.get('/aws/ec2/instance-types');
        return response.data as InstanceType[];
    },

    // Get RDS Instance Classes
    async getRDSInstanceClasses() {
        const response = await apiClient.get('/aws/rds/instance-classes');
        return response.data as RDSInstanceClass[];
    },

    // Get RDS Engines
    async getRDSEngines() {
        const response = await apiClient.get('/aws/rds/engines');
        return response.data as RDSEngine[];
    },

    // Create S3 Bucket
    async createS3Bucket(payload: S3BucketCreateRequest) {
        const response = await apiClient.post('/aws/s3/create-bucket', payload);
        return response.data;
    },

    // Get CloudWatch metrics
    async getCloudWatchMetrics(namespace: string, metricName: string) {
        const response = await apiClient.get(`/aws/cloudwatch/metrics/${namespace}/${metricName}`);
        return response.data as CloudWatchMetric[];
    },

    // Get VPCs
    async getVPCs() {
        const response = await apiClient.get('/aws/vpcs');
        return response.data as VPC[];
    },

    // Launch EC2 instance
    async launchEC2Instance(payload: EC2LaunchRequest) {
        const response = await apiClient.post('/aws/ec2/launch', payload);
        return response.data;
    },

    // Create RDS Database
    async createRDSDatabase(payload: RDSCreateDatabaseRequest) {
        const response = await apiClient.post('/aws/rds/create-database', payload);
        return response.data;
    },

    // Upload file to S3
    async uploadFileToS3(bucket_name: string, object_name: string, file: File) {
        const formData = new FormData();
        formData.append('bucket_name', bucket_name);
        formData.append('object_name', object_name);
        formData.append('file', file);
        const response = await apiClient.post('/aws/s3/upload-file', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // Set S3 Bucket Policy
    async setS3BucketPolicy(payload: S3AccessPolicyRequest) {
        const response = await apiClient.post('/aws/s3/set-bucket-policy', payload);
        return response.data;
    },

    // Delete S3 Object
    async deleteS3Object(payload: S3DeleteObjectRequest) {
        const response = await apiClient.post('/aws/s3/delete-object', payload);
        return response.data;
    }
}; 