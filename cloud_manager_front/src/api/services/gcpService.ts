import apiClient from '../client';

// GCP Interfaces
export interface GCPZone {
  name: string;
  description: string;
  region: string;
  status: string;
}

export interface GCPMachineType {
  name: string;
  description: string;
  guest_cpus: number;
  memory_mb: number;
  zone: string;
}

export interface GCPImage {
  name: string;
  family: string;
  description: string;
  status: string;
  project: string;
}

export interface GCPInstance {
  name: string;
  zone: string;
  machine_type: string;
  status: string;
  network?: string;
}

export interface GCPBucket {
  name: string;
  location: string;
  storage_class: string;
  created?: string;
}

export interface GCPInstanceCreateRequest {
  name: string;
  zone: string;
  machine_type: string;
  image_family: string;
}

export interface GCPBucketCreateRequest {
  name: string;
  location: string;
}

// GCP Service
export const gcpService = {
  // Get available zones
  async getZones(): Promise<GCPZone[]> {
    try {
      const response = await apiClient.get('/gcp/zones');
      return response.data;
    } catch (error) {
      console.error('Error fetching GCP zones:', error);
      throw error;
    }
  },

  // Get machine types for a zone
  async getMachineTypes(zone: string = 'us-central1-a'): Promise<GCPMachineType[]> {
    try {
      const response = await apiClient.get(`/gcp/machine-types?zone=${zone}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching GCP machine types:', error);
      throw error;
    }
  },

  // Get available images
  async getImages(): Promise<GCPImage[]> {
    try {
      const response = await apiClient.get('/gcp/images');
      return response.data;
    } catch (error) {
      console.error('Error fetching GCP images:', error);
      throw error;
    }
  },

  // Get instances
  async getInstances(): Promise<GCPInstance[]> {
    try {
      const response = await apiClient.get('/gcp/instances');
      return response.data;
    } catch (error) {
      console.error('Error fetching GCP instances:', error);
      throw error;
    }
  },

  // Create instance
  async createInstance(request: GCPInstanceCreateRequest): Promise<any> {
    try {
      const response = await apiClient.post('/gcp/instances/create', request);
      return response.data;
    } catch (error) {
      console.error('Error creating GCP instance:', error);
      throw error;
    }
  },

  // Get storage buckets
  async getStorageBuckets(): Promise<GCPBucket[]> {
    try {
      const response = await apiClient.get('/gcp/storage/buckets');
      return response.data;
    } catch (error) {
      console.error('Error fetching GCP storage buckets:', error);
      throw error;
    }
  },

  // Create storage bucket
  async createStorageBucket(request: GCPBucketCreateRequest): Promise<any> {
    try {
      const response = await apiClient.post('/gcp/storage/create-bucket', request);
      return response.data;
    } catch (error) {
      console.error('Error creating GCP storage bucket:', error);
      throw error;
    }
  },

  // Get Cloud SQL instances
  async getSqlInstances(): Promise<any[]> {
    try {
      const response = await apiClient.get('/gcp/sql/instances');
      return response.data;
    } catch (error) {
      console.error('Error fetching Cloud SQL instances:', error);
      throw error;
    }
  },

  // Create Cloud SQL instance
  async createSqlInstance(request: any): Promise<any> {
    try {
      const response = await apiClient.post('/gcp/sql/instances/create', request);
      return response.data;
    } catch (error) {
      console.error('Error creating Cloud SQL instance:', error);
      throw error;
    }
  }
};
