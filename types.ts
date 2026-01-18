
import React from 'react';

export enum Region {
  AL_QASR = 'القصر',
  FAQQU = 'فقوع'
}

export enum Gender {
  MALE = 'ذكور',
  FEMALE = 'اناث'
}

export enum AppView {
  DASHBOARD = 'dashboard',
  SPECIALIZATION_DETAILS = 'specialization_details',
  FINANCIAL_CLAIMS = 'financial_claims',
  FINANCIAL_STATUS = 'financial_status'
}

export interface NavItem {
  id: string;
  label: string;
  region: Region;
  gender: Gender;
  icon: React.ReactNode;
  color: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface TableRow {
  id: string;
  [key: string]: string;
}

export interface IncompleteMonthData {
  month: string;
  schools: string[];
}
