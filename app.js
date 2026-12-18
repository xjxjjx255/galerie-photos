console.log("Galerie chargée !");
console.log("Nombre de photos :", photos.length);

// ===== ÉLÉMENTS HTML =====

const grilleimage = document.getElementById("grille-films");
const compteurfilms = document.getElementById("compteur-films");
const messagevide = document.getElementById("message-vide");

const recherche = document.getElementById("recherche-film");
const trifilms = document.getElementById("tri-films");

const boutonsGenre = document.querySelectorAll(".btn-genre");

const modalefilm = document.getElementById("modale-film");
const modaleaffiche = document.getElementById("modale-affiche");
const modaletitre = document.getElementById("modale-titre");
const modaleinfo = document.getElementById("modale-infos");
const modaleresume = document.getElementById("modale-resume");
const bfermer = document.getElementById("btn-fermer");

// ===== VARIABLES =====

let categorieActuelle = "Tous";

const CLE_FAVORIS = "photos-favoris";

function chargerFavoris() {
    try {
        const donnees = localStorage.getItem(CLE_FAVORIS);
        return donnees !== null ? JSON.parse(donnees) : [];
    } catch {
        return [];
    }
}

let favoris = chargerFavoris();

function sauvegarderFavoris() {
    localStorage.setItem(CLE_FAVORIS, JSON.stringify(favoris));
}

// ===== CRÉER UNE CARTE =====

function creerUneImage(photo) {

    const article = document.createElement("article");

    article.classList.add("nouvelleimagefilm");

    article.dataset.id = photo.id;
    article.dataset.categorie = photo.categorie;

    const image = document.createElement("img");

    image.src = photo.url;
    image.alt = photo.alt;
    image.loading = "lazy";

    const titre = document.createElement("h2");

    titre.textContent = photo.titre;

    const auteur = document.createElement("p");

    auteur.textContent = `Auteur : ${photo.auteur}`;

    const date = document.createElement("p");

    date.textContent = `Date : ${photo.date}`;

    const boutonDetail = document.createElement("button");

    boutonDetail.classList.add("voirdetails");
    boutonDetail.textContent = "Voir les détails";

    boutonDetail.setAttribute(
        "aria-label",
        `Voir les détails de ${photo.titre}`
    );

    const boutonFavori = document.createElement("button");

    boutonFavori.classList.add("btn-favori");
    boutonFavori.dataset.id = photo.id;

    const estFavori = favoris.includes(photo.id);

    boutonFavori.textContent = estFavori ? "♥" : "♡";

    boutonFavori.classList.toggle("est-favori", estFavori);

    boutonFavori.setAttribute(
        "aria-pressed",
        estFavori ? "true" : "false"
    );

    article.append(
        image,
        titre,
        auteur,
        date,
        boutonDetail,
        boutonFavori
    );

    return article;
}

// ===== FILTRER, RECHERCHER ET TRIER =====

function photosAAfficher() {

    const texte = recherche.value.trim().toLowerCase();

    // Filtrer par catégorie

    let resultat = photos.filter((photo) => {

        return categorieActuelle === "Tous" ||
            photo.categorie === categorieActuelle;

    });

    // Rechercher par titre ou auteur

    resultat = resultat.filter((photo) => {

        return (
            photo.titre.toLowerCase().includes(texte) ||
            photo.auteur.toLowerCase().includes(texte)
        );

    });

    // Trier avec le select

    if (trifilms.value === "titre") {

        resultat.sort((a, b) =>
            a.titre.localeCompare(b.titre)
        );

    } else if (trifilms.value === "auteur") {

        resultat.sort((a, b) =>
            a.auteur.localeCompare(b.auteur)
        );

    } else {

        resultat.sort((a, b) =>
            b.date.localeCompare(a.date)
        );

    }

    return resultat;
}

// ===== AFFICHER LES PHOTOS =====

function afficherPhotos() {

    const visibles = photosAAfficher();

    grilleimage.innerHTML = "";

    visibles.forEach((photo) => {

        grilleimage.append(creerUneImage(photo));

    });

    messagevide.hidden = visibles.length > 0;

    compteurfilms.textContent =
        `${visibles.length} photo(s) affichée(s)`;
}

// ===== OUVRIR LA MODALE =====

function ouvrirModale(id) {

    const photo = photos.find((element) => element.id === id);

    if (photo === undefined) {
        return;
    }

    modaleaffiche.src = photo.url;
    modaleaffiche.alt = photo.alt;

    modaletitre.textContent = photo.titre;

    modaleinfo.textContent =
        `${photo.auteur} · ${photo.date} · ${photo.categorie}`;

    modaleresume.textContent = photo.description;

    modalefilm.showModal();
}

// ===== FAVORIS =====

function basculerFavori(bouton) {

    const id = Number(bouton.dataset.id);

    if (favoris.includes(id)) {

        favoris = favoris.filter((element) => element !== id);

    } else {

        favoris.push(id);

    }

    sauvegarderFavoris();

    const estFavori = favoris.includes(id);

    bouton.textContent = estFavori ? "♥" : "♡";

    bouton.classList.toggle("est-favori", estFavori);

    bouton.setAttribute(
        "aria-pressed",
        estFavori ? "true" : "false"
    );
}

// ===== ÉVÉNEMENTS SUR LES CARTES =====

grilleimage.addEventListener("click", (event) => {

    const boutonFavori = event.target.closest(".btn-favori");

    if (boutonFavori !== null) {

        basculerFavori(boutonFavori);

        return;
    }

    const boutonDetail = event.target.closest(".voirdetails");

    if (boutonDetail !== null) {

        const carte = boutonDetail.closest(".nouvelleimagefilm");

        if (carte !== null) {
            ouvrirModale(Number(carte.dataset.id));
        }

    }

});

// ===== FILTRES PAR CATÉGORIE =====

boutonsGenre.forEach((bouton) => {

    bouton.addEventListener("click", () => {

        categorieActuelle = bouton.dataset.categorie;

        boutonsGenre.forEach((element) => {

            element.setAttribute(
                "aria-pressed",
                element === bouton ? "true" : "false"
            );

        });

        afficherPhotos();

    });

});

// ===== RECHERCHE =====

recherche.addEventListener("input", afficherPhotos);

// ===== TRI =====

trifilms.addEventListener("change", afficherPhotos);

// ===== FERMER LA MODALE =====

bfermer.addEventListener("click", () => {

    modalefilm.close();

});

modalefilm.addEventListener("click", (event) => {

    if (event.target === modalefilm) {
        modalefilm.close();
    }

});

// ===== DÉMARRAGE =====

afficherPhotos();
