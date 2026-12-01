const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const root = __dirname;
const dist = path.join(root, 'dist');

fs.rmSync(dist, {
    recursive: true,
    force: true
});

fs.cpSync(path.join(root, 'public'), dist, {
    recursive: true
});

const carsDir = path.join(root, 'src/cars');

const cars = fs.existsSync(carsDir)
    ? fs.readdirSync(carsDir)
        .filter(f => f.endsWith('.md'))
        .map(f => {
            const file = fs.readFileSync(
                path.join(carsDir, f),
                'utf8'
            );

            return matter(file).data;
        })
    : [];

const settings = JSON.parse(
    fs.readFileSync(
        path.join(root, 'src/settings.json'),
        'utf8'
    )
);

fs.writeFileSync(
    path.join(dist, 'data.json'),
    JSON.stringify({ cars, settings }, null, 2)
);

console.log(`Built ${cars.length} vehicle listings`);