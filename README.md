# PixelGear

Internetowy sklep z akcesoriami komputerowymi. Projekt wykorzystuje architekturę frontend–backend oraz MongoDB jako bazę danych. Aplikacja jest konteneryzowana przy użyciu Dockera i Docker Compose.

## Technologie

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Express Session
- Connect Mongo
- bcrypt

### Infrastruktura
- Docker
- Docker Compose
- MongoDB Replica Set

## Struktura projektu

```text
PixelGear/
├── client/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   ├── package-lock.json
│   └── ...
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Funkcjonalności backendu

### Produkty
- Pobieranie listy produktów.
- Paginacja wyników.
- Filtrowanie produktów według kategorii.
- Wyszukiwanie produktów po nazwie i marce.
- Pobieranie szczegółów produktu wraz z wariantami.
- Dodawanie nowych produktów.
- Edycja produktów i ich wariantów.
- Usuwanie produktów wraz z powiązanymi wariantami.

### Autoryzacja administratora
- Logowanie administratora.
- Wylogowywanie administratora.
- Przechowywanie sesji w MongoDB.
- Ochrona operacji administracyjnych.
- Haszowanie i weryfikacja hasła przy użyciu bcrypt.

Autoryzacja opiera się na jednym koncie administratora skonfigurowanym za pomocą zmiennych środowiskowych.

## Model danych

### Product

Produkt zawiera:
- `name` – nazwa produktu.
- `description` – opis produktu.
- `slug` – unikalny identyfikator tekstowy.
- `category` – kategoria produktu.
- `brand` – producent.

Dostępne kategorie:
- `mouse`
- `headphones`
- `keyboard`
- `monitor`

### Variant

Wariant produktu zawiera:
- `product` – referencja do produktu.
- `price` – cena.
- `color` – kolor wariantu.
- `image` – adres obrazu.
- `stock` – liczba dostępnych sztuk.

Dostępne kolory:
- `black`
- `white`

Warianty są powiązane z produktami poprzez referencję MongoDB ObjectId.

## API

Bazowy adres backendu:

`http://localhost:3000`

### Produkty

| Metoda | Endpoint | Opis |
|---|---|---|
| GET | `/api/products` | Pobieranie produktów |
| GET | `/api/products?category=mouse` | Filtrowanie po kategorii |
| GET | `/api/products?page=1&limit=12` | Paginacja |
| GET | `/api/products/search?q=logitech` | Wyszukiwanie |
| GET | `/api/products/:slug` | Szczegóły produktu i warianty |
| POST | `/api/products` | Dodawanie produktu |
| PATCH | `/api/products/:id` | Edycja produktu i wariantów |
| DELETE | `/api/products/:id` | Usuwanie produktu |

Operacje POST, PATCH i DELETE wymagają zalogowania administratora.

### Administrator

| Metoda | Endpoint | Opis |
|---|---|---|
| POST | `/api/admin/login` | Logowanie administratora |
| POST | `/api/admin/logout` | Wylogowanie administratora |

### Test połączenia

`GET /api/basic`

Endpoint zwraca informację o poprawnym działaniu API.

## Wymagania

Do uruchomienia projektu potrzebne są:

- Git
- Docker Desktop
- Docker Compose (dostępny w Docker Desktop)
- Windows, Linux lub macOS obsługujący Docker

## Konfiguracja środowiska

Przed pierwszym uruchomieniem należy utworzyć plik:

`server/.env`

Na podstawie `server/.env.example`.

Przykładowa zawartość:

```env
PORT=3000
MONGO_URI=
SESSION_SECRET=
ADMIN_LOGIN=admin
ADMIN_PASSWORD_HASH=
```

Wartości wymagające uzupełnienia:

- `SESSION_SECRET` – losowy, długi sekret wykorzystywany przez Express Session.
- `ADMIN_LOGIN` – login administratora.
- `ADMIN_PASSWORD_HASH` – hash hasła administratora wygenerowany przy użyciu bcrypt.

W konfiguracji Docker Compose zmienna `MONGO_URI` jest nadpisywana adresem lokalnej bazy MongoDB.

Plik `.env` nie powinien być udostępniany w repozytorium.

## Uruchomienie projektu przez Docker

Projekt składa się z trzech kontenerów:

| Usługa | Technologia | Port |
|---|---|---|
| client | React + Vite | 5173 |
| server | Node.js + Express | 3000 |
| mongodb | MongoDB | 27017 |

MongoDB działa jako jednowęzłowy Replica Set `rs0`. Jest to wymagane przez operacje wykorzystujące transakcje MongoDB.

### Uruchomienie

W głównym katalogu projektu wykonaj:

```bash
docker compose up --build -d
```

Docker zbuduje obrazy frontendu i backendu, pobierze obraz MongoDB i uruchomi wszystkie usługi.

### Dostęp do aplikacji

Frontend:

`http://localhost:5173`

Backend:

`http://localhost:3000`

Test API:

`http://localhost:3000/api/basic`

### Przydatne komendy Docker

Sprawdzenie statusu kontenerów:

```bash
docker compose ps
```

Wyświetlenie logów:

```bash
docker compose logs -f
```

Logi konkretnej usługi:

```bash
docker compose logs -f server
```

Zatrzymanie kontenerów:

```bash
docker compose down
```

Ponowne uruchomienie:

```bash
docker compose up -d
```

Przebudowanie obrazów po zmianach w kodzie:

```bash
docker compose up --build -d
```

Zatrzymanie i usunięcie kontenerów wraz z wolumenami:

```bash
docker compose down -v
```

**Uwaga:** polecenie `docker compose down -v` usuwa również wolumen MongoDB i przechowywane w nim dane. Nie należy go używać, jeśli chcemy zachować lokalną bazę.

## Baza danych MongoDB

Projekt korzysta z lokalnej instancji MongoDB uruchomionej w kontenerze Docker.

Dane bazy są przechowywane w trwałym wolumenie:

`mongodb_data`

Dzięki temu dane pozostają dostępne po zatrzymaniu i ponownym uruchomieniu kontenerów.

### Import danych z MongoDB Atlas

Repozytorium nie zawiera kopii bazy danych. Dump należy uzyskać osobno od osoby przygotowującej środowisko lub wygenerować z własnej instancji MongoDB Atlas.

Przykładowa struktura kopii:

```text
dump/
└── pixelgear_database/
    ├── products.bson
    ├── products.metadata.json
    ├── variants.bson
    ├── variants.metadata.json
    ├── sessions.bson
    └── sessions.metadata.json
```

Po otrzymaniu dumpa i uruchomieniu kontenerów wykonaj w głównym katalogu projektu:

Skopiowanie danych do kontenera:

```powershell
docker compose cp ./dump/pixelgear_database mongodb:/tmp/pixelgear_database
```

Import do lokalnej bazy:

```powershell
docker compose exec mongodb mongorestore --db=pixelgear_database /tmp/pixelgear_database
```

Sprawdzenie kolekcji:

```powershell
docker compose exec mongodb mongosh pixelgear_database --eval "db.getCollectionNames()"
```

Sprawdzenie liczby dokumentów:

```powershell
docker compose exec mongodb mongosh pixelgear_database --eval "print('Products:', db.products.countDocuments()); print('Variants:', db.variants.countDocuments())"
```

Dump zawiera dane i nie powinien być umieszczany w publicznym repozytorium.

## Komunikacja między kontenerami

Kontenery komunikują się ze sobą przez wewnętrzną sieć Docker Compose.

- Frontend jest dostępny z przeglądarki pod `localhost:5173`.
- Vite przekazuje żądania `/api` do backendu pod `http://server:3000`.
- Backend łączy się z MongoDB pod `mongodb:27017`.

Adresy `server` i `mongodb` są nazwami usług Docker Compose. Wewnątrz kontenerów nie należy zastępować ich adresem `localhost`.

## Uwagi

- Każdy developer powinien posiadać własny plik `server/.env`.
- Plik `.env` nie jest przechowywany w repozytorium.
- Lokalna baza MongoDB jest niezależna od MongoDB Atlas.
- Dane lokalnej bazy są przechowywane w wolumenie Dockera.
- Dump bazy danych jest przekazywany niezależnie od repozytorium.
