-- Add MANAGER and SALESPERSON roles non-destructively while preserving all existing RoleCode values and users
ALTER TYPE "RoleCode" ADD VALUE IF NOT EXISTS 'MANAGER';
ALTER TYPE "RoleCode" ADD VALUE IF NOT EXISTS 'SALESPERSON';
