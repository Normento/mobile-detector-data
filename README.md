# @mobile-detector/data

Source of Truth centralisé pour les données des opérateurs mobiles.

## Structure

Le fichier `operators.json` contient toutes les données nécessaires pour la détection d'opérateurs :

- **Pays supportés** : Actuellement le Bénin (BJ)
- **Opérateurs** : MTN, Moov, Celtiis
- **Préfixes** : Liste complète des préfixes par opérateur
- **Métadonnées** : Format, validation, aliases

## Format JSON

```json
{
  "countries": {
    "BJ": {
      "countryCode": "229",
      "operators": {
        "MTN": {
          "prefixes": [42, 46, 50, ...]
        }
      }
    }
  }
}
```

## Utilisation

Ce package est utilisé par tous les packages de détection (JS, PHP, Python) pour garantir la cohérence.

## Ajout d'un nouveau pays

1. Ajouter l'entrée dans `operators.json`
2. Suivre la même structure que le Bénin
3. Valider avec `npm run validate`
4. Mettre à jour la version
