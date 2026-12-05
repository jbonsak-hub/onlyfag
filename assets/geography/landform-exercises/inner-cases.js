export const innerCases = [
  {
    id: 'siccar-point',
    title: 'To lagrekker ved Siccar Point',
    figure: {
      src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Hutton%27s_unconformity_at_Siccar_Point%2C_Scotland.jpg/960px-Hutton%27s_unconformity_at_Siccar_Point%2C_Scotland.jpg',
      fallbackSrc: 'https://upload.wikimedia.org/wikipedia/commons/1/16/Hutton%27s_unconformity_at_Siccar_Point%2C_Scotland.jpg',
      alt: 'Kystberg i Skottland. Mørke, nesten loddrette lag ender mot en grense. Over grensa ligger rødbrune lag som heller mye mindre.',
      credit: {
        label: 'Foto av PawełS · Wikimedia Commons · CC BY-SA 4.0',
        href: 'https://commons.wikimedia.org/wiki/File:Hutton%27s_unconformity_at_Siccar_Point,_Scotland.jpg',
      },
    },
    parts: [
      {
        label: 'Les berget',
        prompt: 'Studer kystberget på bildet. Beskriv hvordan lagene på hver side av grensa heller. Pek ut et trekk som tyder på at de to lagrekkene ikke ble dannet rett etter hverandre.',
        answer: 'De mørke lagene under grensa står bratt. De rødbrune lagene over grensa heller mye slakere. De bratte lagene er avskåret mot grensa og fortsetter ikke inn i de røde. Det tyder på at den nederste lagrekka ble vippet opp og slitt ned før den øverste ble avsatt.',
      },
      {
        label: 'Gjenfortell historien',
        prompt: 'Foreslå en rekkefølge for hendelsene fra de første sedimentene ble avsatt til vi kunne se begge lagrekkene i en kystskrent. Vis hvor indre og ytre krefter kommer inn.',
        answer: 'Sedimenter ble først avsatt og ble etter hvert til bergart. Bevegelser i jordskorpa deformerte og vippet opp lagene. Erosjon skar over de bratte lagene. Nye sedimenter ble deretter avsatt over erosjonsflata og ble til rød sandstein. Senere erosjon blottla begge lagrekkene ved kysten.',
      },
      {
        label: 'Finn tidsgapet',
        prompt: 'Lagene ligger inntil hverandre. En elev mener derfor at aldersforskjellen må være liten. Bruk bildet til å vurdere påstanden, og foreslå én måte å anslå aldersforskjellen på.',
        answer: 'Grensa representerer et tidsrom der de eldre lagene ble deformert og erodert før nye lag ble avsatt. Bildet viser rekkefølgen, mens lengden på tidsrommet krever mer informasjon. Hvis vi finner fossiler med kjent alder i begge lagrekkene, kan vi bruke dem til å anslå når sedimentene ble avsatt. Forskjellen mellom avsetningsaldrene omfatter både tidsgapet og eventuell tid fra lagene vi undersøker til selve grensa.',
      },
    ],
  },
  {
    id: 'earthquake-site-effects',
    title: 'Samme skjelv, ulik risting',
    figure: {
      src: '/assets/geography/landform-exercises/practice-figures/skjelv-to-steder.svg',
      alt: 'Snitt med punkt X i dypet og P rett over på overflata. A på fast berggrunn og B på løse sedimenter ligger begge åtte kilometer fra P. Kurven ved B har større utslag over lengre tid enn kurven ved A på samme skala.',
    },
    parts: [
      {
        label: 'Fra brudd til bølger',
        prompt: 'A og B registrerer det samme jordskjelvet. Hvilke fagbegreper passer for X og P i figuren? Forklar hvordan langsom bevegelse kan utløse et plutselig brudd som merkes begge steder.',
        answer: 'X er fokus, stedet der bruddet starter. P er episenteret, punktet rett over fokus på overflata. To deler av jordskorpa kan sitte fast langs en forkastning mens berggrunnen rundt deformeres og spenning bygger seg opp. Når forkastningen gir etter og sidene forskyves brått, sprer noe av energien seg som seismiske bølger til blant annet A og B.',
      },
      {
        label: 'Sammenlign risting',
        prompt: 'Bruk kurvene til å beskrive forskjellen på ristingen ved A og B. Foreslå en forklaring ut fra snittet. Hva betyr forskjellen for magnituden til jordskjelvet?',
        answer: 'B har større utslag, og ristingen varer lenger i de skjematiske registreringene. Myke løsmasser kan forsterke bevegelsene, og bølger kan reflekteres i en sedimentfylt dal. A ligger på fast berggrunn. Magnituden sier noe om størrelsen på selve jordskjelvet og er den samme for begge steder. Ristingen varierer lokalt.',
      },
      {
        label: 'Undersøk forklaringen',
        prompt: 'Hvordan ville du undersøkt om løsmassene forklarer forskjellen i risting? Foreslå hva du vil måle, hva du vil holde mest mulig likt, og hva som ville styrket hypotesen.',
        answer: 'Sett like målere direkte på bakken ved flere steder på fast berg og løsmasser, omtrent like langt fra forkastningen. Sammenlign utslag og varighet ved de samme skjelvene. Om målerne på løsmasser gjennomgående registrerer kraftigere eller lengre risting, styrker det hypotesen. Gjentatte målinger er viktige fordi bølgeveien og måten selve bruddet utvikler seg på, også kan gi forskjeller.',
      },
    ],
  },
];
