-- Datos ficticios. Fotografías ilustrativas: fuentes y licencia en README.md.
-- Repetir de forma secuencial; el nombre identifica solo estos registros de ejemplo.
INSERT INTO cats (name, age, sex, breed, color, description, personality, image_url, status)
SELECT seed.name, seed.age, seed.sex, seed.breed, seed.color,
       seed.description, seed.personality, seed.image_url, 'AVAILABLE'
FROM (
    VALUES
    ('Milo', 3, 'MALE', 'común europeo', 'naranja', 'Pequeño explorador que disfruta perseguir pelotas.', 'Juguetón y curioso.', 'https://images.pexels.com/photos/39381443/pexels-photo-39381443.jpeg?auto=compress&cs=tinysrgb&w=800'),
    ('Luna', 5, 'FEMALE', 'persa', 'blanco', 'Disfruta descansar en lugares cómodos y tranquilos.', 'Dulce y tranquila.', 'https://images.pexels.com/photos/14025145/pexels-photo-14025145.jpeg?auto=compress&cs=tinysrgb&w=800'),
    ('Salem', 8, 'MALE', 'Bombay', 'negro', 'Observador que disfruta explorar cada rincón.', 'Inteligente y reservado.', 'https://images.pexels.com/photos/16985830/pexels-photo-16985830.jpeg?auto=compress&cs=tinysrgb&w=800'),
    ('Canela', 4, 'FEMALE', 'común europeo', 'tricolor', 'Le encanta descubrir juguetes y recibir compañía.', 'Activa y cariñosa.', 'https://images.pexels.com/photos/36971939/pexels-photo-36971939.jpeg?auto=compress&cs=tinysrgb&w=800'),
    ('Nube', 12, 'MALE', 'British Shorthair', 'gris', 'Compañero sereno que disfruta observar por la ventana.', 'Calmado y sociable.', 'https://images.pexels.com/photos/32419599/pexels-photo-32419599.jpeg?auto=compress&cs=tinysrgb&w=800'),
    ('Mochi', 6, 'FEMALE', 'siamés', 'crema', 'Busca compañía y disfruta los juegos compartidos.', 'Comunicativa y afectuosa.', 'https://images.pexels.com/photos/341522/pexels-photo-341522.jpeg?auto=compress&cs=tinysrgb&w=800'),
    ('Oreo', 7, 'MALE', 'común europeo', 'blanco y negro', 'Se entretiene explorando cajas y túneles.', 'Travieso y amistoso.', 'https://images.pexels.com/photos/36511498/pexels-photo-36511498.jpeg?auto=compress&cs=tinysrgb&w=800'),
    ('Miel', 3, 'FEMALE', 'común europeo', 'naranja y blanco', 'Pequeña compañera que alterna juegos y siestas.', 'Tierna y juguetona.', 'https://images.pexels.com/photos/10529039/pexels-photo-10529039.jpeg?auto=compress&cs=tinysrgb&w=800'),
    ('Simba', 10, 'MALE', 'común europeo', 'atigrado', 'Disfruta trepar y observar lo que ocurre a su alrededor.', 'Enérgico y curioso.', 'https://images.pexels.com/photos/1761400/pexels-photo-1761400.jpeg?auto=compress&cs=tinysrgb&w=800'),
    ('Lila', 14, 'FEMALE', 'persa', 'tricolor', 'Prefiere los espacios tranquilos y las caricias suaves.', 'Serena y cariñosa.', 'https://images.pexels.com/photos/31030982/pexels-photo-31030982.jpeg?auto=compress&cs=tinysrgb&w=800'),
    ('Copito', 18, 'MALE', 'común europeo', 'gris y blanco', 'Disfruta acompañar las actividades de la casa.', 'Noble y tranquilo.', 'https://images.pexels.com/photos/3967432/pexels-photo-3967432.jpeg?auto=compress&cs=tinysrgb&w=800'),
    ('Trufa', 9, 'FEMALE', 'común europeo', 'carey', 'Explora con calma y se acerca cuando gana confianza.', 'Independiente y curiosa.', 'https://images.pexels.com/photos/18688870/pexels-photo-18688870.jpeg?auto=compress&cs=tinysrgb&w=800')
) AS seed (name, age, sex, breed, color, description, personality, image_url)
WHERE NOT EXISTS (
    SELECT 1 FROM cats WHERE cats.name = seed.name
);
