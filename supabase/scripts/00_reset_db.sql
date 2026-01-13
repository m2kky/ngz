-- Dangerous: This script drops all tables, views, and types in the public schema
-- Run this in your Supabase SQL Editor to reset the database

begin;

  -- Drop all tables
  drop schema public cascade;
  create schema public;

  -- Restore default permissions
  grant usage on schema public to postgres, anon, authenticated, service_role;

  alter default privileges in schema public grant all on tables to postgres, anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to postgres, anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to postgres, anon, authenticated, service_role;

commit;
