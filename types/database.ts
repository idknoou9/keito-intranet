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
      };
      memberships: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          role: 'admin' | 'manager' | 'inspector' | 'viewer' | 'contractor';
        };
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
      };
    };
  };
}
