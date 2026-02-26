export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string;
          code: string;
          name: string;
          active: boolean;
          created_by: string;
          updated_by: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          name: string;
          active?: boolean;
          created_by: string;
          updated_by: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          name?: string;
          active?: boolean;
          created_by?: string;
          updated_by?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      memberships: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          role: 'admin' | 'manager' | 'inspector' | 'viewer' | 'contractor';
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          role: 'admin' | 'manager' | 'inspector' | 'viewer' | 'contractor';
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          role?: 'admin' | 'manager' | 'inspector' | 'viewer' | 'contractor';
        };
        Relationships: [];
      };
      inbox_entries: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          status: string;
          type: string;
          discipline: string;
          file_key: string | null;
          created_by: string;
          updated_by: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          status?: string;
          type: string;
          discipline: string;
          file_key?: string | null;
          created_by: string;
          updated_by: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          title?: string;
          status?: string;
          type?: string;
          discipline?: string;
          file_key?: string | null;
          created_by?: string;
          updated_by?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      document_versions: {
        Row: {
          id: string;
          project_id: string;
          logical_document_id: string;
          version: string;
          is_current: boolean;
          file_key: string;
          created_by: string;
          updated_by: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          logical_document_id: string;
          version: string;
          is_current?: boolean;
          file_key: string;
          created_by: string;
          updated_by: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          logical_document_id?: string;
          version?: string;
          is_current?: boolean;
          file_key?: string;
          created_by?: string;
          updated_by?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      bitacora_entries: {
        Row: {
          id: string;
          project_id: string;
          notes: string;
          photo_key: string | null;
          created_by: string;
          updated_by: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          notes: string;
          photo_key?: string | null;
          created_by: string;
          updated_by: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          notes?: string;
          photo_key?: string | null;
          created_by?: string;
          updated_by?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      meetings: {
        Row: {
          id: string;
          project_id: string;
          summary: string;
          status: string;
          due_date: string | null;
          created_by: string;
          updated_by: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          summary: string;
          status?: string;
          due_date?: string | null;
          created_by: string;
          updated_by: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          summary?: string;
          status?: string;
          due_date?: string | null;
          created_by?: string;
          updated_by?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      rdi: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          status: string;
          due_date: string | null;
          responsible_user_id: string;
          attachment_key: string | null;
          created_by: string;
          updated_by: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          status?: string;
          due_date?: string | null;
          responsible_user_id: string;
          attachment_key?: string | null;
          created_by: string;
          updated_by: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          title?: string;
          status?: string;
          due_date?: string | null;
          responsible_user_id?: string;
          attachment_key?: string | null;
          created_by?: string;
          updated_by?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      eepp_submissions: {
        Row: {
          id: string;
          project_id: string;
          status: string;
          excel_file_key: string;
          created_by: string;
          updated_by: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          status?: string;
          excel_file_key: string;
          created_by: string;
          updated_by: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          status?: string;
          excel_file_key?: string;
          created_by?: string;
          updated_by?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      storage_metadata: {
        Row: {
          id: string;
          project_id: string;
          file_key: string;
          module: string;
          mime_type: string;
          file_size: number;
          created_by: string;
          updated_by: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          file_key: string;
          module: string;
          mime_type: string;
          file_size: number;
          created_by: string;
          updated_by: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          file_key?: string;
          module?: string;
          mime_type?: string;
          file_size?: number;
          created_by?: string;
          updated_by?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      file_access_logs: {
        Row: {
          id: string;
          project_id: string;
          file_key: string;
          action: 'download' | 'upload';
          created_by: string;
          updated_by: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          file_key: string;
          action: 'download' | 'upload';
          created_by: string;
          updated_by: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          file_key?: string;
          action?: 'download' | 'upload';
          created_by?: string;
          updated_by?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
