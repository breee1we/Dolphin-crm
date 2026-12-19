USE dolphin_crm;

INSERT INTO contacts (title, firstname, lastname, email, telephone, company, type, assigned_to, created_by, created_at, updated_at) VALUES
('Mr', 'Alex', 'Johnson', 'alex.johnson@brightfuture.com', '876-555-0101', 'Bright Future Ltd', 'Sales Lead', 1, 1, NOW(), NOW()),
('Ms', 'Maria', 'Brown', 'maria.brown@islandtech.com', '876-555-0102', 'Island Tech', 'Support', 1, 1, NOW(), NOW()),
('Dr', 'Daniel', 'Clarke', 'daniel.clarke@healthfirst.com', '876-555-0103', 'HealthFirst Clinic', 'Sales Lead', 1, 1, NOW(), NOW()),
('Mrs', 'Sandra', 'Williams', 'sandra.williams@greenleaf.com', '876-555-0104', 'Greenleaf Foods', 'Support', 1, 1, NOW(), NOW()),
('Prof', 'Peter', 'Campbell', 'peter.campbell@mona.edu', '876-555-0105', 'Mona Research Group', 'Sales Lead', 1, 1, NOW(), NOW());

INSERT INTO notes (contact_id, comment, created_by, created_at) VALUES
(1, 'Called Tuesday, wants a quote.', 1, NOW()),
(1, 'Sent the quote by email.', 1, NOW()),
(2, 'Reported a login problem. Resolved.', 1, NOW()),
(3, 'Interested in a demo next week.', 1, NOW());
