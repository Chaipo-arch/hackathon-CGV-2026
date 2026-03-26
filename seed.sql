-- Amazon (analyse_id = 1)
INSERT INTO clauses (type, content, severity, score_impact, analyse_id) VALUES
  ('PRIVACY',  'Les données sont partagées avec des tiers sans consentement explicite.', 'high',   -20, 1),
  ('LEGAL',    'Modification unilatérale des CGV sans préavis.',                         'high',   -18, 1),
  ('SECURITY', 'Données conservées 5 ans après la fin du contrat.',                      'medium', -10, 1),
  ('PRIVACY',  'Revente possible à des partenaires commerciaux.',                        'high',   -15, 1),
  ('LEGAL',    'Tribunal compétent mentionné, RGPD respecté.',                           'low',     -5, 1);

-- Cdiscount (analyse_id = 2)
INSERT INTO clauses (type, content, severity, score_impact, analyse_id) VALUES
  ('PRIVACY',  'Collecte limitée aux données nécessaires à la commande.',                'medium', -10, 2),
  ('LEGAL',    'Clause limitative de responsabilité très large.',                        'high',   -18, 2),
  ('SECURITY', 'Données supprimées 12 mois après la dernière commande.',                 'low',     -5, 2),
  ('PRIVACY',  'Partage avec partenaires logistiques uniquement.',                       'medium',  -8, 2),
  ('LEGAL',    'Médiation possible via la plateforme européenne ODR.',                   'low',     -5, 2);

-- Fnac (analyse_id = 3)
INSERT INTO clauses (type, content, severity, score_impact, analyse_id) VALUES
  ('PRIVACY',  'Consentement explicite requis pour chaque usage.',                       'low',     -3, 3),
  ('LEGAL',    'CGV conformes aux recommandations de la DGCCRF.',                        'low',     -3, 3),
  ('SECURITY', 'Durée de conservation non précisée pour certaines données.',             'medium',  -8, 3),
  ('PRIVACY',  'Aucune revente à des tiers mentionnée.',                                 'low',     -3, 3),
  ('LEGAL',    'DPO désigné, droit d accès et de suppression garanti.',                  'low',     -5, 3);

-- Netflix (analyse_id = 4)
INSERT INTO clauses (type, content, severity, score_impact, analyse_id) VALUES
  ('PRIVACY',  'Données de visionnage utilisées à des fins publicitaires.',              'high',   -20, 4),
  ('LEGAL',    'Résiliation possible sans remboursement au prorata.',                    'high',   -15, 4),
  ('SECURITY', 'Partage des données avec les studios partenaires.',                      'medium', -10, 4),
  ('PRIVACY',  'Historique conservé indéfiniment sauf demande explicite.',               'medium', -10, 4),
  ('LEGAL',    'Droit de recours limité, arbitrage obligatoire.',                        'high',   -12, 4);

-- Spotify (analyse_id = 5)
INSERT INTO clauses (type, content, severity, score_impact, analyse_id) VALUES
  ('PRIVACY',  'Données partagées avec les partenaires publicitaires.',                  'medium', -10, 5),
  ('LEGAL',    'Modification des conditions sans notification directe.',                 'medium',  -8, 5),
  ('SECURITY', 'Données de localisation collectées en arrière-plan.',                    'high',   -15, 5),
  ('PRIVACY',  'Possibilité de supprimer les données sur demande.',                      'low',     -3, 5),
  ('LEGAL',    'Recours via médiation européenne disponible.',                           'low',     -5, 5);