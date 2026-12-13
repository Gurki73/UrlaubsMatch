The problem: a couple can't agree on a destination.
The mechanic: quiz, profiles, board, then a real deep link.
The idea is for sale, not the code (your own words).
Credits for the stock photos.
A short "Werbung" note: result links are affiliate links.

<german>
# UrlaubsMatch

Ein Marketing-Tool für Reiseagenturen: Wenn ein Paar sich nicht auf ein
Reiseziel einigen kann, finden beide spielerisch heraus, was ihnen wichtig
ist, und was dem anderen wichtig ist. Ergebnis ist kein Vertrag, sondern
ein Kompromiss.

**Das Konzept ist das Produkt, nicht der Code.**

Live-Demo: https://gurki73.github.io/UrlaubsMatch/

## Idee

1. **Quiz:** Zwei getrennte Bilder-Quizze (Person A, Person B). Keine
   direkten Entscheidungsfragen, nur Stimmungen und Vorlieben.
2. **Profile:** Die Antworten werden pro Kategorie ausgewertet; übrig bleiben
   nur die echten Konflikte.
3. **Brett (in Arbeit):** Ein Tic-Tac-Toe mit gewichteten Feldern löst die
   verbleibenden Konflikte. Gewonnen wird nicht, es geht um den Kompromiss.
4. **Ergebnis (in Arbeit):** Ein Link zu einem echten Angebot bei einem
   Partner (Affiliate-Link, als Werbung gekennzeichnet).

## Stand

Prototyp: Quiz und Auswertung laufen, Brett und Angebots-Links folgen.

## Technik

Vanilla HTML/CSS/JS ohne Abhängigkeiten. Tests mit Node:
`node tests/analysis.test.js`. Barrierefreiheit: ARIA, Farbe ist nie der
einzige Informationsträger.

## Lizenz und Bilder

Der Code steht unter der MIT-Lizenz (siehe `LICENSE`). Die Stockfotos stammen
von Pexels, liegen nicht in diesem Repository und sind von der MIT-Lizenz
nicht erfasst.

## Werbung

Ergebnis-Links führen zu Partnerseiten. Es handelt sich um Affiliate-Links,
bei einer Buchung erhält der Betreiber eine Provision.
