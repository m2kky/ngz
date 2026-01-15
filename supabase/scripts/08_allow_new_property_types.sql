-- Allow 'person' and 'files' as property types
ALTER TABLE property_definitions DROP CONSTRAINT IF EXISTS property_definitions_property_type_check;

ALTER TABLE property_definitions 
ADD CONSTRAINT property_definitions_property_type_check 
CHECK (property_type IN (
  'text', 
  'number', 
  'date', 
  'select', 
  'multi_select', 
  'checkbox', 
  'url', 
  'email', 
  'person', 
  'files'
));
