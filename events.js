/* The finished events and the card sets. Both lists are plain JSON: double quotes, no comments inside, no comma after the last item.

   RIFTBOUND_EVENTS   One entry per event. tools/add_event.py makes it. The facts at its top (slug to dataFile) can be corrected by
                      hand. Everything after dataFile is worked out from the data file by tools/update.py, so changes there are lost.
                      postBans: true = played after the set's ban list, false = before it, null = the set has no ban list.
   RIFTBOUND_SETS     name, code, released (YYYY-MM-DD), color (used on dark), light (used on white), logo (picture, optional). */
window.RIFTBOUND_EVENTS = [
  {
    "slug": "mexico-city-showdown",
    "shortName": "Mexico City Showdown",
    "title": "Showdown Series CDMX Diciembre 2026",
    "eventType": "Showdown Series",
    "set": "Radiance",
    "postBans": true,
    "banNote": "Radiance ban list, effective Nov 23, 2026",
    "date": "Sat, Dec 19, 2026",
    "dateSort": "2026-12-19",
    "dateLabel": "Dec 19–20, 2026",
    "location": "Sang Sang · Expo Reforma, Av. Morelos 67, Juárez, Cuauhtémoc, 06600 Ciudad de México, CDMX, México",
    "city": "Mexico City, Mexico",
    "region": "North America",
    "lat": 19.43302,
    "lon": -99.151825,
    "dataFile": "data/mexico-city-showdown.js?v=d4e3176bce",
    "pilots": 469,
    "matches": 1797,
    "legends": 46,
    "winner": "Mudkip",
    "winnerLegend": "Nasus, Curator of the Sands",
    "winnerImg": "assets/legends/nasus-curator-of-the-sands.webp",
    "featured": [
      {
        "legend": "Kennen, Heart of the Tempest",
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "LeBlanc, Deceiver",
        "short": "LeBlanc",
        "img": "assets/legends/leblanc-deceiver.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Rengar, Pridestalker",
        "short": "Rengar",
        "img": "assets/legends/rengar-pridestalker.webp",
        "tag": "Secret OP"
      }
    ],
    "top": [
      {
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "share": 0.0597
      },
      {
        "short": "Vex",
        "img": "assets/legends/vex-gloomist.webp",
        "share": 0.0597
      },
      {
        "short": "Lillia",
        "img": "assets/legends/lillia-bashful-bloom.webp",
        "share": 0.0533
      },
      {
        "short": "Diana",
        "img": "assets/legends/diana-scorn-of-the-moon.webp",
        "share": 0.0512
      }
    ],
    "ticker": [
      "<b>Most played</b> Kennen 6.0% · Vex 6.0% · Lillia 5.3%",
      "<b>Winner</b> Mudkip (Nasus)",
      "<b>Best win rate vs the field</b> Rengar 55.8% (16 pilots)",
      "<b>Meta Staple</b> Kennen",
      "<b>Meta Staple</b> LeBlanc",
      "<b>Secret OP</b> Rengar",
      "<b>Mirror King</b> LicenciadoReigen, Evelynn 1-2"
    ],
    "summary": "Kennen led the field at 6.0%; Mudkip won it with Nasus. Rengar had the best win rate vs the field (55.8% from 16 pilots)."
  },
  {
    "slug": "sao-paulo-showdown",
    "shortName": "São Paulo Showdown",
    "title": "Showdown Series: São Paulo (LigaFest)",
    "eventType": "Showdown Series",
    "set": "Radiance",
    "postBans": true,
    "banNote": "Radiance ban list, effective Nov 23, 2026",
    "date": "Sat, Dec 12, 2026",
    "dateSort": "2026-12-12",
    "dateLabel": "Dec 12–13, 2026",
    "location": "LigaMagic · LigaFest, Centro de Convenções Frei Caneca, Rua Frei Caneca 569, São Paulo, Brazil",
    "city": "São Paulo, Brazil",
    "region": "South America",
    "lat": -23.5536,
    "lon": -46.6534,
    "metalSets": [
      "Unleashed",
      "Vendetta",
      "Radiance"
    ],
    "metalSource": "https://pororift.com/tournaments/sd-sao-paulo-2026",
    "startUtc": "2026-12-12T12:00:00.000Z",
    "dataFile": "data/sao-paulo-showdown.js?v=7c0cc28080",
    "pilots": 707,
    "matches": 2625,
    "legends": 43,
    "winner": "Romani",
    "winnerLegend": "Diana, Scorn of the Moon",
    "winnerImg": "assets/legends/diana-scorn-of-the-moon.webp",
    "featured": [
      {
        "legend": "Diana, Scorn of the Moon",
        "short": "Diana",
        "img": "assets/legends/diana-scorn-of-the-moon.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Nasus, Curator of the Sands",
        "short": "Nasus",
        "img": "assets/legends/nasus-curator-of-the-sands.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Akali, Rogue Assassin",
        "short": "Akali",
        "img": "assets/legends/akali-rogue-assassin.webp",
        "tag": "Secret OP"
      }
    ],
    "top": [
      {
        "short": "Diana",
        "img": "assets/legends/diana-scorn-of-the-moon.webp",
        "share": 0.0707
      },
      {
        "short": "Evelynn",
        "img": "assets/legends/evelynn-agony-s-embrace.webp",
        "share": 0.0636
      },
      {
        "short": "Nasus",
        "img": "assets/legends/nasus-curator-of-the-sands.webp",
        "share": 0.0622
      },
      {
        "short": "Lillia",
        "img": "assets/legends/lillia-bashful-bloom.webp",
        "share": 0.0622
      }
    ],
    "ticker": [
      "<b>Most played</b> Diana 7.1% · Evelynn 6.4% · Nasus 6.2%",
      "<b>Winner</b> Romani (Diana)",
      "<b>Best win rate vs the field</b> Diana 59.8% (50 pilots)",
      "<b>Meta Staple</b> Diana",
      "<b>Meta Staple</b> Nasus",
      "<b>Secret OP</b> Akali",
      "<b>Mirror King</b> 00000000007, Diana 3-0"
    ],
    "summary": "Diana led the field at 7.1%; Romani won it with Diana."
  },
  {
    "slug": "continental-north-america",
    "shortName": "NA Regional",
    "title": "Regional Championship: North America",
    "eventType": "Regional Championship",
    "set": "Radiance",
    "postBans": true,
    "banNote": "Radiance ban list, effective Nov 23, 2026",
    "date": "Dec 11–13, 2026",
    "dateSort": "2026-12-11",
    "dateLabel": "Dec 11–13, 2026",
    "location": "North America · Convergence Fest, Las Vegas, NV",
    "city": "Las Vegas, USA",
    "region": "North America",
    "lat": 36.131,
    "lon": -115.152,
    "metalSets": [
      "Unleashed",
      "Vendetta",
      "Radiance"
    ],
    "metalSource": "https://riftboundop.com/season-5-rcna-prizing/",
    "dataFile": "data/continental-north-america.js?v=c6fda3b5c0",
    "pilots": 373,
    "matches": 1328,
    "legends": 28,
    "winner": "ASC A Turtle",
    "winnerLegend": "Kennen, Heart of the Tempest",
    "winnerImg": "assets/legends/kennen-heart-of-the-tempest.webp",
    "featured": [
      {
        "legend": "Vex, Gloomist",
        "short": "Vex",
        "img": "assets/legends/vex-gloomist.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Sett, The Boss",
        "short": "Sett",
        "img": "assets/legends/sett-the-boss.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Azir, Emperor of the Sands",
        "short": "Azir",
        "img": "assets/legends/azir-emperor-of-the-sands.webp",
        "tag": "Secret OP"
      }
    ],
    "top": [
      {
        "short": "Nasus",
        "img": "assets/legends/nasus-curator-of-the-sands.webp",
        "share": 0.1394
      },
      {
        "short": "Irelia",
        "img": "assets/legends/irelia-blade-dancer.webp",
        "share": 0.1046
      },
      {
        "short": "Vex",
        "img": "assets/legends/vex-gloomist.webp",
        "share": 0.0992
      },
      {
        "short": "Fiora",
        "img": "assets/legends/fiora-grand-duelist.webp",
        "share": 0.0965
      }
    ],
    "ticker": [
      "<b>Most played</b> Nasus 13.9% · Irelia 10.5% · Vex 9.9%",
      "<b>Winner</b> ASC A Turtle (Kennen)",
      "<b>Best win rate vs the field</b> Rek'Sai 62.2% (11 pilots)",
      "<b>Meta Staple</b> Vex",
      "<b>Meta Staple</b> Sett",
      "<b>Secret OP</b> Azir",
      "<b>Mirror King</b> Javier D, Nasus 3-0"
    ],
    "summary": "Nasus led the field at 13.9%; ASC A Turtle won it with Kennen. Rek'Sai had the best win rate vs the field (62.2% from 11 pilots)."
  },
  {
    "slug": "osijek-showdown",
    "shortName": "Osijek Showdown",
    "title": "Showdown Series: Osijek (Phoenix Feather)",
    "eventType": "Showdown Series",
    "set": "Radiance",
    "postBans": true,
    "banNote": "Radiance ban list, effective Nov 23, 2026",
    "date": "Sat, Dec 5, 2026",
    "dateSort": "2026-12-05",
    "dateLabel": "Dec 5–6, 2026",
    "location": "Phoenix Feather · ZOO Hotel Osijek, Trg Lava Mirskog 3, Osijek, Croatia",
    "city": "Osijek, Croatia",
    "region": "Europe",
    "lat": 45.5602,
    "lon": 18.6771,
    "metalSets": [
      "Unleashed",
      "Vendetta",
      "Radiance"
    ],
    "metalSource": "https://www.phoenix-feather.eu/riftbound-showdown-osijek-december-2026/",
    "startUtc": "2026-12-05T08:30:00.000Z",
    "dataFile": "data/osijek-showdown.js?v=c430eb2e9e",
    "pilots": 164,
    "matches": 690,
    "legends": 38,
    "winner": "nabadac23",
    "winnerLegend": "Rengar, Pridestalker",
    "winnerImg": "assets/legends/rengar-pridestalker.webp",
    "featured": [
      {
        "legend": "Nasus, Curator of the Sands",
        "short": "Nasus",
        "img": "assets/legends/nasus-curator-of-the-sands.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Akali, Rogue Assassin",
        "short": "Akali",
        "img": "assets/legends/akali-rogue-assassin.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Rengar, Pridestalker",
        "short": "Rengar",
        "img": "assets/legends/rengar-pridestalker.webp",
        "tag": "Closer"
      }
    ],
    "top": [
      {
        "short": "Nasus",
        "img": "assets/legends/nasus-curator-of-the-sands.webp",
        "share": 0.061
      },
      {
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "share": 0.0549
      },
      {
        "short": "Akali",
        "img": "assets/legends/akali-rogue-assassin.webp",
        "share": 0.0549
      },
      {
        "short": "Lillia",
        "img": "assets/legends/lillia-bashful-bloom.webp",
        "share": 0.0488
      }
    ],
    "ticker": [
      "<b>Most played</b> Nasus 6.1% · Kennen 5.5% · Akali 5.5%",
      "<b>Winner</b> nabadac23 (Rengar)",
      "<b>Best win rate vs the field</b> Rengar 58.0% (7 pilots)",
      "<b>Meta Staple</b> Nasus",
      "<b>Meta Staple</b> Akali",
      "<b>Closer</b> Rengar",
      "<b>Mirror King</b> kxeno, Kennen 1-2"
    ],
    "summary": "Nasus led the field at 6.1%; nabadac23 won it with Rengar. Rengar had the best win rate vs the field (58.0% from 7 pilots)."
  },
  {
    "slug": "budapest-showdown",
    "shortName": "Budapest Showdown",
    "title": "Showdown Series: Budapest (Delta 1 Esports)",
    "eventType": "Showdown Series",
    "set": "Radiance",
    "postBans": true,
    "banNote": "Radiance ban list, effective Nov 23, 2026",
    "date": "Sat, Nov 28, 2026",
    "dateSort": "2026-11-28",
    "dateLabel": "Nov 28–29, 2026",
    "location": "Delta 1 Esports · World Mall, Szentmihályi út 167-169, Budapest, Hungary",
    "city": "Budapest, Hungary",
    "region": "Europe",
    "lat": 47.5491,
    "lon": 19.1478,
    "metalSets": [
      "Unleashed",
      "Vendetta",
      "Radiance"
    ],
    "metalSource": "https://riftbound.delta1.hu/",
    "startUtc": "2026-11-28T08:00:00.000Z",
    "dataFile": "data/budapest-showdown.js?v=4b21d583be",
    "pilots": 536,
    "matches": 1976,
    "legends": 42,
    "winner": "PoW Kapi",
    "winnerLegend": "Ornn, Fire Below the Mountain",
    "winnerImg": "assets/legends/ornn-fire-below-the-mountain.webp",
    "featured": [
      {
        "legend": "Nasus, Curator of the Sands",
        "short": "Nasus",
        "img": "assets/legends/nasus-curator-of-the-sands.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Vex, Gloomist",
        "short": "Vex",
        "img": "assets/legends/vex-gloomist.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Kennen, Heart of the Tempest",
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "tag": "Secret OP"
      }
    ],
    "top": [
      {
        "short": "Evelynn",
        "img": "assets/legends/evelynn-agony-s-embrace.webp",
        "share": 0.0728
      },
      {
        "short": "Nasus",
        "img": "assets/legends/nasus-curator-of-the-sands.webp",
        "share": 0.056
      },
      {
        "short": "Vex",
        "img": "assets/legends/vex-gloomist.webp",
        "share": 0.0541
      },
      {
        "short": "Rengar",
        "img": "assets/legends/rengar-pridestalker.webp",
        "share": 0.0504
      }
    ],
    "ticker": [
      "<b>Most played</b> Evelynn 7.3% · Nasus 5.6% · Vex 5.4%",
      "<b>Winner</b> PoW Kapi (Ornn)",
      "<b>Best win rate vs the field</b> Irelia 65.1% (10 pilots)",
      "<b>Meta Staple</b> Nasus",
      "<b>Meta Staple</b> Vex",
      "<b>Secret OP</b> Kennen",
      "<b>Mirror King</b> HXN Tats, Irelia 2-1"
    ],
    "summary": "Evelynn led the field at 7.3%; PoW Kapi won it with Ornn. Irelia had the best win rate vs the field (65.1% from 10 pilots)."
  },
  {
    "slug": "manila-showdown",
    "shortName": "Manila Showdown",
    "title": "Showdown Series: Manila (UNBOX Greenhills)",
    "eventType": "Showdown Series",
    "set": "Radiance",
    "postBans": true,
    "banNote": "Radiance ban list, effective Nov 23, 2026",
    "date": "Sat, Nov 28, 2026",
    "dateSort": "2026-11-28",
    "dateLabel": "Nov 28–29, 2026",
    "location": "UNBOX Greenhills · The Elements at Centris, Quezon City, Metro Manila, Philippines",
    "city": "Manila, Philippines",
    "region": "APAC",
    "lat": 14.6415,
    "lon": 121.0411,
    "metalSets": [
      "Unleashed",
      "Vendetta",
      "Radiance"
    ],
    "metalSource": "https://pororift.com/tournaments/sd-manila-2026",
    "startUtc": "2026-11-27T23:00:00.000Z",
    "dataFile": "data/manila-showdown.js?v=19e3915a57",
    "pilots": 496,
    "matches": 1913,
    "legends": 42,
    "winner": "Andre Ryan See",
    "winnerLegend": "Evelynn, Agony's Embrace",
    "winnerImg": "assets/legends/evelynn-agony-s-embrace.webp",
    "featured": [
      {
        "legend": "Vex, Gloomist",
        "short": "Vex",
        "img": "assets/legends/vex-gloomist.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Evelynn, Agony's Embrace",
        "short": "Evelynn",
        "img": "assets/legends/evelynn-agony-s-embrace.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Master Yi, Wuju Bladesman",
        "short": "Master Yi (Bladesman)",
        "img": "assets/legends/master-yi-wuju-bladesman.webp",
        "tag": "Unproven"
      }
    ],
    "top": [
      {
        "short": "Vex",
        "img": "assets/legends/vex-gloomist.webp",
        "share": 0.0625
      },
      {
        "short": "Rengar",
        "img": "assets/legends/rengar-pridestalker.webp",
        "share": 0.0565
      },
      {
        "short": "Riven",
        "img": "assets/legends/riven-the-exile.webp",
        "share": 0.0524
      },
      {
        "short": "Evelynn",
        "img": "assets/legends/evelynn-agony-s-embrace.webp",
        "share": 0.0504
      }
    ],
    "ticker": [
      "<b>Most played</b> Vex 6.3% · Rengar 5.6% · Riven 5.2%",
      "<b>Winner</b> Andre Ryan See (Evelynn)",
      "<b>Best win rate vs the field</b> Lillia 56.1% (24 pilots)",
      "<b>Meta Staple</b> Vex",
      "<b>Meta Staple</b> Evelynn",
      "<b>Unproven</b> Master Yi (Bladesman)",
      "<b>Mirror King</b> TAC CaraCute, Lillia 2-0-1"
    ],
    "summary": "Vex led the field at 6.3%; Andre Ryan See won it with Evelynn. Lillia had the best win rate vs the field (56.1% from 24 pilots)."
  },
  {
    "slug": "continental-europe",
    "shortName": "Europe Regional",
    "title": "Regional Championship: Europe",
    "eventType": "Regional Championship",
    "set": "Radiance",
    "postBans": false,
    "banNote": "Radiance ban list, effective Nov 23, 2026",
    "date": "Fri, Nov 6, 2026",
    "dateSort": "2026-11-06",
    "dateLabel": "Nov 6–8, 2026",
    "location": "Europe · Messepiazza 1, 70629 Stuttgart, Germany",
    "city": "Stuttgart, Germany",
    "region": "Europe",
    "lat": 48.694,
    "lon": 9.192,
    "metalSets": [
      "Unleashed",
      "Vendetta",
      "Radiance"
    ],
    "metalSource": "https://playriftbound.com/en-us/news/organizedplay/regional-championships-competitive-integrity-prizing/",
    "dataFile": "data/continental-europe.js?v=a25a9a4c96",
    "pilots": 309,
    "matches": 1130,
    "legends": 28,
    "winner": "ASC Evansrhim",
    "winnerLegend": "Kennen, Heart of the Tempest",
    "winnerImg": "assets/legends/kennen-heart-of-the-tempest.webp",
    "featured": [
      {
        "legend": "Riven, The Exile",
        "short": "Riven",
        "img": "assets/legends/riven-the-exile.webp",
        "tag": "Meta Monster"
      },
      {
        "legend": "Rek'Sai, Void Burrower",
        "short": "Rek'Sai",
        "img": "assets/legends/rek-sai-void-burrower.webp",
        "tag": "Secret OP"
      },
      {
        "legend": "Jayce, Defender of Tomorrow",
        "short": "Jayce",
        "img": "assets/legends/jayce-defender-of-tomorrow.webp",
        "tag": "Meta Punisher"
      }
    ],
    "top": [
      {
        "short": "Riven",
        "img": "assets/legends/riven-the-exile.webp",
        "share": 0.4078
      },
      {
        "short": "Kai'Sa",
        "img": "assets/legends/kai-sa-daughter-of-the-void.webp",
        "share": 0.1683
      },
      {
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "share": 0.1456
      },
      {
        "short": "Master Yi",
        "img": "assets/legends/master-yi-wuju-bladesman.webp",
        "share": 0.0518
      }
    ],
    "ticker": [
      "<b>Most played</b> Riven 40.8% · Kai'Sa 16.8% · Kennen 14.6%",
      "<b>Winner</b> ASC Evansrhim (Kennen)",
      "<b>Best win rate vs the field</b> Jayce 61.5% (5 pilots)",
      "<b>Meta Monster</b> Riven",
      "<b>Secret OP</b> Rek'Sai",
      "<b>Meta Punisher</b> Jayce",
      "<b>Mirror King</b> WscieklyArbuz, Riven 6-0"
    ],
    "summary": "Riven led the field at 40.8%, a Meta Monster; ASC Evansrhim won it with Kennen. Jayce had the best win rate vs the field (61.5% from 5 pilots)."
  },
  {
    "slug": "orlando-showdown",
    "shortName": "Orlando Showdown",
    "title": "Showdown Series: Orlando (CoolStuffCon)",
    "eventType": "Showdown Series",
    "set": "Radiance",
    "postBans": false,
    "banNote": "Radiance ban list, effective Nov 23, 2026",
    "date": "Sat, Oct 31, 2026",
    "dateSort": "2026-10-31",
    "dateLabel": "Oct 31–Nov 1, 2026",
    "location": "CoolStuffInc · CoolStuffCon, Hyatt Regency Orlando, 9801 International Dr, Orlando, FL, USA",
    "city": "Orlando, USA",
    "region": "North America",
    "lat": 28.4286,
    "lon": -81.4688,
    "metalSets": [
      "Unleashed",
      "Vendetta",
      "Radiance"
    ],
    "metalSource": "https://riftbound.zone/en/showdown-series-orlando-complete-guide/",
    "startUtc": "2026-10-31T13:30:00.000Z",
    "dataFile": "data/orlando-showdown.js?v=c1cc94ae51",
    "pilots": 527,
    "matches": 1810,
    "legends": 43,
    "winner": "MERC Koopastar",
    "winnerLegend": "Riven, The Exile",
    "winnerImg": "assets/legends/riven-the-exile.webp",
    "featured": [
      {
        "legend": "Riven, The Exile",
        "short": "Riven",
        "img": "assets/legends/riven-the-exile.webp",
        "tag": "Meta Monster"
      },
      {
        "legend": "Kennen, Heart of the Tempest",
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Jayce, Defender of Tomorrow",
        "short": "Jayce",
        "img": "assets/legends/jayce-defender-of-tomorrow.webp",
        "tag": "Secret OP"
      }
    ],
    "top": [
      {
        "short": "Riven",
        "img": "assets/legends/riven-the-exile.webp",
        "share": 0.167
      },
      {
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "share": 0.0873
      },
      {
        "short": "Kai'Sa",
        "img": "assets/legends/kai-sa-daughter-of-the-void.webp",
        "share": 0.0569
      },
      {
        "short": "Vex",
        "img": "assets/legends/vex-gloomist.webp",
        "share": 0.0474
      }
    ],
    "ticker": [
      "<b>Most played</b> Riven 16.7% · Kennen 8.7% · Kai'Sa 5.7%",
      "<b>Winner</b> MERC Koopastar (Riven)",
      "<b>Best win rate vs the field</b> Jayce 63.3% (10 pilots)",
      "<b>Meta Monster</b> Riven",
      "<b>Meta Staple</b> Kennen",
      "<b>Secret OP</b> Jayce",
      "<b>Mirror King</b> CATL TsimpleT, Kennen 4-0"
    ],
    "summary": "Riven led the field at 16.7%, a Meta Monster; MERC Koopastar won it with Riven. Jayce had the best win rate vs the field (63.3% from 10 pilots)."
  },
  {
    "slug": "sacramento-showdown",
    "shortName": "Sacramento Showdown",
    "title": "Showdown Series: Sacramento (LDXP)",
    "eventType": "Showdown Series",
    "set": "Radiance",
    "postBans": false,
    "banNote": "Radiance ban list, effective Nov 23, 2026",
    "date": "Sat, Oct 24, 2026",
    "dateSort": "2026-10-24",
    "dateLabel": "Oct 24–25, 2026",
    "location": "Laughing Dragon Events (LDXP) · Sacramento Convention Center, 1401 K St, Sacramento, CA, USA",
    "city": "Sacramento, USA",
    "region": "North America",
    "lat": 38.5781,
    "lon": -121.4893,
    "metalSets": [
      "Unleashed",
      "Vendetta",
      "Radiance"
    ],
    "metalSource": "https://topdeck.gg/event/ldxp-sacramento-riftbound-showdown-25k",
    "startUtc": "2026-10-24T16:00:00.000Z",
    "dataFile": "data/sacramento-showdown.js?v=55da9f65fb",
    "pilots": 723,
    "matches": 2525,
    "legends": 46,
    "winner": "Nam Dang",
    "winnerLegend": "Riven, The Exile",
    "winnerImg": "assets/legends/riven-the-exile.webp",
    "featured": [
      {
        "legend": "Riven, The Exile",
        "short": "Riven",
        "img": "assets/legends/riven-the-exile.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Kennen, Heart of the Tempest",
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "LeBlanc, Deceiver",
        "short": "LeBlanc",
        "img": "assets/legends/leblanc-deceiver.webp",
        "tag": "Secret OP"
      }
    ],
    "top": [
      {
        "short": "Riven",
        "img": "assets/legends/riven-the-exile.webp",
        "share": 0.1328
      },
      {
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "share": 0.0775
      },
      {
        "short": "Kai'Sa",
        "img": "assets/legends/kai-sa-daughter-of-the-void.webp",
        "share": 0.047
      },
      {
        "short": "Akali",
        "img": "assets/legends/akali-rogue-assassin.webp",
        "share": 0.047
      }
    ],
    "ticker": [
      "<b>Most played</b> Riven 13.3% · Kennen 7.7% · Kai'Sa 4.7%",
      "<b>Winner</b> Nam Dang (Riven)",
      "<b>Best win rate vs the field</b> Riven 60.5% (96 pilots)",
      "<b>Meta Staple</b> Riven",
      "<b>Meta Staple</b> Kennen",
      "<b>Secret OP</b> LeBlanc",
      "<b>Mirror King</b> Nam Dang, Riven 6-0"
    ],
    "summary": "Riven led the field at 13.3%; Nam Dang won it with Riven."
  },
  {
    "slug": "melbourne-showdown",
    "shortName": "Melbourne Showdown",
    "title": "Showdown Series: Melbourne (Let's Play Games)",
    "eventType": "Showdown Series",
    "set": "Radiance",
    "postBans": false,
    "banNote": "Radiance ban list, effective Nov 23, 2026",
    "date": "Sat, Oct 24, 2026",
    "dateSort": "2026-10-24",
    "dateLabel": "Oct 24–25, 2026",
    "location": "Let's Play Games · Arrow On Swanston, 488 Swanston St, Carlton VIC 3053, Australia",
    "city": "Melbourne, Australia",
    "region": "APAC",
    "lat": -37.8136,
    "lon": 144.9631,
    "metalSets": [
      "Unleashed",
      "Vendetta",
      "Radiance"
    ],
    "metalSource": "https://events.letsplaygames.com.au/events/riftbound-showdown-series-melbourne/tickets",
    "startUtc": "2026-10-23T23:00:00.000Z",
    "dataFile": "data/melbourne-showdown.js?v=00789fd8ee",
    "pilots": 239,
    "matches": 962,
    "legends": 36,
    "winner": "Soul",
    "winnerLegend": "Diana, Scorn of the Moon",
    "winnerImg": "assets/legends/diana-scorn-of-the-moon.webp",
    "featured": [
      {
        "legend": "Riven, The Exile",
        "short": "Riven",
        "img": "assets/legends/riven-the-exile.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Diana, Scorn of the Moon",
        "short": "Diana",
        "img": "assets/legends/diana-scorn-of-the-moon.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Kennen, Heart of the Tempest",
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "tag": "Secret OP"
      }
    ],
    "top": [
      {
        "short": "Riven",
        "img": "assets/legends/riven-the-exile.webp",
        "share": 0.0837
      },
      {
        "short": "Lillia",
        "img": "assets/legends/lillia-bashful-bloom.webp",
        "share": 0.0837
      },
      {
        "short": "Seraphine",
        "img": "assets/legends/seraphine-starry-eyed-songstress.webp",
        "share": 0.0544
      },
      {
        "short": "Diana",
        "img": "assets/legends/diana-scorn-of-the-moon.webp",
        "share": 0.046
      }
    ],
    "ticker": [
      "<b>Most played</b> Riven 8.4% · Lillia 8.4% · Seraphine 5.4%",
      "<b>Winner</b> Soul (Diana)",
      "<b>Best win rate vs the field</b> Kennen 64.6% (8 pilots)",
      "<b>Meta Staple</b> Riven",
      "<b>Meta Staple</b> Diana",
      "<b>Secret OP</b> Kennen",
      "<b>Mirror King</b> his sion, Riven 2-0-1"
    ],
    "summary": "Riven led the field at 8.4%; Soul won it with Diana. Kennen had the best win rate vs the field (64.6% from 8 pilots)."
  },
  {
    "slug": "los-angeles",
    "shortName": "LA Regional",
    "title": "Regional Qualifier: Los Angeles",
    "eventType": "Regional Qualifier",
    "set": "Vendetta",
    "postBans": null,
    "banNote": null,
    "date": "Sat, Sep 26, 2026",
    "dateSort": "2026-09-26",
    "dateLabel": "Sep 25–27, 2026",
    "location": "Los Angeles · 1201 S Figueroa St, Los Angeles, CA 90015, USA",
    "city": "Los Angeles, USA",
    "region": "North America",
    "lat": 34.0403,
    "lon": -118.2696,
    "metalSets": [
      "Spiritforged",
      "Unleashed",
      "Vendetta"
    ],
    "metalSource": "https://playriftbound.com/en-us/news/organizedplay/all-eyes-on-los-angeles/",
    "dataFile": "data/los-angeles.js?v=c3d274dda2",
    "pilots": 1962,
    "matches": 6808,
    "legends": 44,
    "winner": "DSG Prismaticism",
    "winnerLegend": "Rengar, Pridestalker",
    "winnerImg": "assets/legends/rengar-pridestalker.webp",
    "featured": [
      {
        "legend": "Irelia, Blade Dancer",
        "short": "Irelia",
        "img": "assets/legends/irelia-blade-dancer.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Kennen, Heart of the Tempest",
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Ornn, Fire Below the Mountain",
        "short": "Ornn",
        "img": "assets/legends/ornn-fire-below-the-mountain.webp",
        "tag": "Secret OP"
      }
    ],
    "top": [
      {
        "short": "Irelia",
        "img": "assets/legends/irelia-blade-dancer.webp",
        "share": 0.0984
      },
      {
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "share": 0.0841
      },
      {
        "short": "Jayce",
        "img": "assets/legends/jayce-defender-of-tomorrow.webp",
        "share": 0.078
      },
      {
        "short": "LeBlanc",
        "img": "assets/legends/leblanc-deceiver.webp",
        "share": 0.0759
      }
    ],
    "ticker": [
      "<b>Most played</b> Irelia 9.8% · Kennen 8.4% · Jayce 7.8%",
      "<b>Winner</b> DSG Prismaticism (Rengar)",
      "<b>Best win rate vs the field</b> Kennen 56.9% (165 pilots)",
      "<b>Meta Staple</b> Irelia",
      "<b>Meta Staple</b> Kennen",
      "<b>Secret OP</b> Ornn",
      "<b>Mirror King</b> Arya, Kennen 4-0"
    ],
    "summary": "Irelia led the field at 9.8%; DSG Prismaticism won it with Rengar. Kennen had the best win rate vs the field (56.9% from 165 pilots)."
  },
  {
    "slug": "singapore",
    "shortName": "Singapore Regional",
    "title": "Regional Qualifier: Singapore",
    "eventType": "Regional Qualifier",
    "set": "Vendetta",
    "postBans": null,
    "banNote": null,
    "date": "Sat, Sep 5, 2026",
    "dateSort": "2026-09-05",
    "dateLabel": "Sep 4–6, 2026",
    "location": "Singapore · 1 Expo Dr, Singapore 486150",
    "city": "Singapore",
    "region": "APAC",
    "lat": 1.3347,
    "lon": 103.9615,
    "metalSets": [
      "Spiritforged",
      "Unleashed",
      "Vendetta"
    ],
    "metalSource": "https://playriftbound.com/en-us/news/organizedplay/all-eyes-on-singapore/",
    "dataFile": "data/singapore.js?v=787b77e364",
    "pilots": 1893,
    "matches": 6793,
    "legends": 43,
    "winner": "Gorica",
    "winnerLegend": "Akali, Rogue Assassin",
    "winnerImg": "assets/legends/akali-rogue-assassin.webp",
    "featured": [
      {
        "legend": "Kennen, Heart of the Tempest",
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Azir, Emperor of the Sands",
        "short": "Azir",
        "img": "assets/legends/azir-emperor-of-the-sands.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Jayce, Defender of Tomorrow",
        "short": "Jayce",
        "img": "assets/legends/jayce-defender-of-tomorrow.webp",
        "tag": "Secret OP"
      }
    ],
    "top": [
      {
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "share": 0.1152
      },
      {
        "short": "Irelia",
        "img": "assets/legends/irelia-blade-dancer.webp",
        "share": 0.0755
      },
      {
        "short": "Master Yi (Bladesman)",
        "img": "assets/legends/master-yi-wuju-bladesman.webp",
        "share": 0.0655
      },
      {
        "short": "Rengar",
        "img": "assets/legends/rengar-pridestalker.webp",
        "share": 0.0618
      }
    ],
    "ticker": [
      "<b>Most played</b> Kennen 11.5% · Irelia 7.6% · Master Yi (Bladesman) 6.6%",
      "<b>Winner</b> Gorica (Akali)",
      "<b>Best win rate vs the field</b> Kennen 55.1% (218 pilots)",
      "<b>Meta Staple</b> Kennen",
      "<b>Meta Staple</b> Azir",
      "<b>Secret OP</b> Jayce",
      "<b>Mirror King</b> Prohell, Kennen 3-0"
    ],
    "summary": "Kennen led the field at 11.5%; Gorica won it with Akali."
  },
  {
    "slug": "barcelona",
    "shortName": "Barcelona Regional",
    "title": "Regional Qualifier: Barcelona",
    "eventType": "Regional Qualifier",
    "set": "Vendetta",
    "postBans": null,
    "banNote": null,
    "date": "Sat, Aug 22, 2026",
    "dateSort": "2026-08-22",
    "dateLabel": "Aug 21–23, 2026",
    "location": "Barcelona · Av. de la Reina Maria Cristina, s/n, Sants-Montjuïc, 08004 Barcelona, Spain",
    "city": "Barcelona, Spain",
    "region": "Europe",
    "lat": 41.3739,
    "lon": 2.1511,
    "metalSets": [
      "Spiritforged",
      "Unleashed",
      "Vendetta"
    ],
    "metalSource": "https://playriftbound.com/en-us/news/organizedplay/all-eyes-on-barcelona/",
    "dataFile": "data/barcelona.js?v=a0c0c3085f",
    "pilots": 2133,
    "matches": 7468,
    "legends": 41,
    "winner": "MICE TheManLand",
    "winnerLegend": "Ornn, Fire Below the Mountain",
    "winnerImg": "assets/legends/ornn-fire-below-the-mountain.webp",
    "featured": [
      {
        "legend": "Kennen, Heart of the Tempest",
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Master Yi, Wuju Bladesman",
        "short": "Master Yi (Bladesman)",
        "img": "assets/legends/master-yi-wuju-bladesman.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Azir, Emperor of the Sands",
        "short": "Azir",
        "img": "assets/legends/azir-emperor-of-the-sands.webp",
        "tag": "Secret OP"
      }
    ],
    "top": [
      {
        "short": "Kennen",
        "img": "assets/legends/kennen-heart-of-the-tempest.webp",
        "share": 0.1266
      },
      {
        "short": "Master Yi (Bladesman)",
        "img": "assets/legends/master-yi-wuju-bladesman.webp",
        "share": 0.0933
      },
      {
        "short": "Irelia",
        "img": "assets/legends/irelia-blade-dancer.webp",
        "share": 0.0774
      },
      {
        "short": "Rek'Sai",
        "img": "assets/legends/rek-sai-void-burrower.webp",
        "share": 0.0511
      }
    ],
    "ticker": [
      "<b>Most played</b> Kennen 12.7% · Master Yi (Bladesman) 9.3% · Irelia 7.7%",
      "<b>Winner</b> MICE TheManLand (Ornn)",
      "<b>Best win rate vs the field</b> Kennen 55.5% (270 pilots)",
      "<b>Meta Staple</b> Kennen",
      "<b>Meta Staple</b> Master Yi (Bladesman)",
      "<b>Secret OP</b> Azir",
      "<b>Mirror King</b> DSG Prismaticism, Rengar 3-0"
    ],
    "summary": "Kennen led the field at 12.7%; MICE TheManLand won it with Ornn."
  },
  {
    "slug": "hartford",
    "shortName": "Hartford Regional",
    "title": "Regional Qualifier: Hartford",
    "eventType": "Regional Qualifier",
    "set": "Unleashed",
    "postBans": null,
    "banNote": null,
    "date": "Sat, Jun 20, 2026",
    "dateSort": "2026-06-20",
    "dateLabel": "Jun 19–21, 2026",
    "location": "Hartford · 100 Columbus Blvd, Hartford, CT 06103, USA",
    "city": "Hartford, USA",
    "region": "North America",
    "lat": 41.7637,
    "lon": -72.6734,
    "dataFile": "data/hartford.js?v=ba09422f7a",
    "pilots": 1587,
    "matches": 5815,
    "legends": 40,
    "winner": "Factor",
    "winnerLegend": "Master Yi, Wuju Bladesman",
    "winnerImg": "assets/legends/master-yi-wuju-bladesman.webp",
    "featured": [
      {
        "legend": "Master Yi, Wuju Bladesman",
        "short": "Master Yi (Bladesman)",
        "img": "assets/legends/master-yi-wuju-bladesman.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Diana, Scorn of the Moon",
        "short": "Diana",
        "img": "assets/legends/diana-scorn-of-the-moon.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Ezreal, Prodigal Explorer",
        "short": "Ezreal",
        "img": "assets/legends/ezreal-prodigal-explorer.webp",
        "tag": "Secret OP"
      }
    ],
    "top": [
      {
        "short": "Master Yi (Bladesman)",
        "img": "assets/legends/master-yi-wuju-bladesman.webp",
        "share": 0.1128
      },
      {
        "short": "Diana",
        "img": "assets/legends/diana-scorn-of-the-moon.webp",
        "share": 0.0813
      },
      {
        "short": "Irelia",
        "img": "assets/legends/irelia-blade-dancer.webp",
        "share": 0.0567
      },
      {
        "short": "LeBlanc",
        "img": "assets/legends/leblanc-deceiver.webp",
        "share": 0.0479
      }
    ],
    "ticker": [
      "<b>Most played</b> Master Yi (Bladesman) 11.3% · Diana 8.1% · Irelia 5.7%",
      "<b>Winner</b> Factor (Master Yi (Bladesman))",
      "<b>Best win rate vs the field</b> Master Yi (Bladesman) 54.9% (179 pilots)",
      "<b>Meta Staple</b> Master Yi (Bladesman)",
      "<b>Meta Staple</b> Diana",
      "<b>Secret OP</b> Ezreal",
      "<b>Mirror King</b> ASC Evansrhim, Diana 4-0"
    ],
    "summary": "Master Yi (Bladesman) led the field at 11.3%; Factor won it with Master Yi (Bladesman)."
  },
  {
    "slug": "utrecht",
    "shortName": "Utrecht Regional",
    "title": "Regional Qualifier: Utrecht",
    "eventType": "Regional Qualifier",
    "set": "Unleashed",
    "postBans": null,
    "banNote": null,
    "date": "Sat, Jun 13, 2026",
    "dateSort": "2026-06-13",
    "dateLabel": "Jun 12–14, 2026",
    "location": "Utrecht · Jaarbeursplein 6, 3521 AZ Utrecht, Netherlands",
    "city": "Utrecht, Netherlands",
    "region": "Europe",
    "lat": 52.0865,
    "lon": 5.1066,
    "dataFile": "data/utrecht.js?v=e35954c90a",
    "pilots": 1805,
    "matches": 6463,
    "legends": 40,
    "winner": "Squirtle",
    "winnerLegend": "Azir, Emperor of the Sands",
    "winnerImg": "assets/legends/azir-emperor-of-the-sands.webp",
    "featured": [
      {
        "legend": "Master Yi, Wuju Bladesman",
        "short": "Master Yi (Bladesman)",
        "img": "assets/legends/master-yi-wuju-bladesman.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Diana, Scorn of the Moon",
        "short": "Diana",
        "img": "assets/legends/diana-scorn-of-the-moon.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Viktor, Herald of the Arcane",
        "short": "Viktor",
        "img": "assets/legends/viktor-herald-of-the-arcane.webp",
        "tag": "Secret OP"
      }
    ],
    "top": [
      {
        "short": "Master Yi (Bladesman)",
        "img": "assets/legends/master-yi-wuju-bladesman.webp",
        "share": 0.1014
      },
      {
        "short": "Diana",
        "img": "assets/legends/diana-scorn-of-the-moon.webp",
        "share": 0.0964
      },
      {
        "short": "Irelia",
        "img": "assets/legends/irelia-blade-dancer.webp",
        "share": 0.0936
      },
      {
        "short": "LeBlanc",
        "img": "assets/legends/leblanc-deceiver.webp",
        "share": 0.0632
      }
    ],
    "ticker": [
      "<b>Most played</b> Master Yi (Bladesman) 10.1% · Diana 9.6% · Irelia 9.4%",
      "<b>Winner</b> Squirtle (Azir)",
      "<b>Best win rate vs the field</b> Master Yi (Bladesman) 58.7% (183 pilots)",
      "<b>Meta Staple</b> Master Yi (Bladesman)",
      "<b>Meta Staple</b> Diana",
      "<b>Secret OP</b> Viktor",
      "<b>Mirror King</b> wojtek, Master Yi (Bladesman) 5-0"
    ],
    "summary": "Master Yi (Bladesman) led the field at 10.1%; Squirtle won it with Azir."
  },
  {
    "slug": "vancouver",
    "shortName": "Vancouver Regional",
    "title": "Regional Qualifier: Vancouver",
    "eventType": "Regional Qualifier",
    "set": "Unleashed",
    "postBans": null,
    "banNote": null,
    "date": "Sat, May 30, 2026",
    "dateSort": "2026-05-30",
    "dateLabel": "May 29–31, 2026",
    "location": "Vancouver · 1055 Canada Pl, Vancouver, BC V6C 0C3, Canada",
    "city": "Vancouver, Canada",
    "region": "North America",
    "lat": 49.2888,
    "lon": -123.1111,
    "dataFile": "data/vancouver.js?v=226ac34b6b",
    "pilots": 1472,
    "matches": 5396,
    "legends": 40,
    "winner": "CTG Alanzq",
    "winnerLegend": "Diana, Scorn of the Moon",
    "winnerImg": "assets/legends/diana-scorn-of-the-moon.webp",
    "featured": [
      {
        "legend": "Irelia, Blade Dancer",
        "short": "Irelia",
        "img": "assets/legends/irelia-blade-dancer.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Master Yi, Wuju Bladesman",
        "short": "Master Yi (Bladesman)",
        "img": "assets/legends/master-yi-wuju-bladesman.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Annie, Dark Child",
        "short": "Annie",
        "img": "assets/legends/annie-dark-child.webp",
        "tag": "Secret OP"
      }
    ],
    "top": [
      {
        "short": "Irelia",
        "img": "assets/legends/irelia-blade-dancer.webp",
        "share": 0.0876
      },
      {
        "short": "LeBlanc",
        "img": "assets/legends/leblanc-deceiver.webp",
        "share": 0.0686
      },
      {
        "short": "Diana",
        "img": "assets/legends/diana-scorn-of-the-moon.webp",
        "share": 0.0639
      },
      {
        "short": "Master Yi (Bladesman)",
        "img": "assets/legends/master-yi-wuju-bladesman.webp",
        "share": 0.0611
      }
    ],
    "ticker": [
      "<b>Most played</b> Irelia 8.8% · LeBlanc 6.9% · Diana 6.4%",
      "<b>Winner</b> CTG Alanzq (Diana)",
      "<b>Best win rate vs the field</b> Jax 55.0% (6 pilots)",
      "<b>Meta Staple</b> Irelia",
      "<b>Meta Staple</b> Master Yi (Bladesman)",
      "<b>Secret OP</b> Annie",
      "<b>Mirror King</b> justcuz, Irelia 3-0"
    ],
    "summary": "Irelia led the field at 8.8%; CTG Alanzq won it with Diana. Jax had the best win rate vs the field (55.0% from 6 pilots)."
  },
  {
    "slug": "sydney",
    "shortName": "Sydney Regional",
    "title": "Regional Qualifier: Sydney",
    "eventType": "Regional Qualifier",
    "set": "Unleashed",
    "postBans": null,
    "banNote": null,
    "date": "Sat, May 16, 2026",
    "dateSort": "2026-05-16",
    "dateLabel": "May 16–17, 2026",
    "location": "Sydney · Grand Parade, Sydney Olympic Park NSW 2127, Australia",
    "city": "Sydney, Australia",
    "region": "APAC",
    "lat": -33.847,
    "lon": 151.067,
    "metalSets": [
      "Origins",
      "Proving Grounds",
      "Spiritforged",
      "Unleashed"
    ],
    "metalSource": "https://playriftbound.com/en-us/news/announcements/eyes-on-sydney-what-to-know/",
    "dataFile": "data/sydney.js?v=0dcfba316c",
    "pilots": 1222,
    "matches": 4442,
    "legends": 40,
    "winner": "EDG Rico1997",
    "winnerLegend": "Irelia, Blade Dancer",
    "winnerImg": "assets/legends/irelia-blade-dancer.webp",
    "featured": [
      {
        "legend": "Irelia, Blade Dancer",
        "short": "Irelia",
        "img": "assets/legends/irelia-blade-dancer.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Master Yi, Wuju Bladesman",
        "short": "Master Yi (Bladesman)",
        "img": "assets/legends/master-yi-wuju-bladesman.webp",
        "tag": "Meta Staple"
      },
      {
        "legend": "Poppy, Keeper of the Hammer",
        "short": "Poppy",
        "img": "assets/legends/poppy-keeper-of-the-hammer.webp",
        "tag": "Secret OP"
      }
    ],
    "top": [
      {
        "short": "LeBlanc",
        "img": "assets/legends/leblanc-deceiver.webp",
        "share": 0.0696
      },
      {
        "short": "Irelia",
        "img": "assets/legends/irelia-blade-dancer.webp",
        "share": 0.0638
      },
      {
        "short": "Master Yi (Bladesman)",
        "img": "assets/legends/master-yi-wuju-bladesman.webp",
        "share": 0.0589
      },
      {
        "short": "Diana",
        "img": "assets/legends/diana-scorn-of-the-moon.webp",
        "share": 0.0458
      }
    ],
    "ticker": [
      "<b>Most played</b> LeBlanc 7.0% · Irelia 6.4% · Master Yi (Bladesman) 5.9%",
      "<b>Winner</b> EDG Rico1997 (Irelia)",
      "<b>Best win rate vs the field</b> Sivir 57.2% (23 pilots)",
      "<b>Meta Staple</b> Irelia",
      "<b>Meta Staple</b> Master Yi (Bladesman)",
      "<b>Secret OP</b> Poppy",
      "<b>Mirror King</b> Ryuuchu, Irelia 3-0"
    ],
    "summary": "LeBlanc led the field at 7.0%; EDG Rico1997 won it with Irelia. Sivir had the best win rate vs the field (57.2% from 23 pilots)."
  }
];
window.RIFTBOUND_SETS = [
  {
    "name": "Origins",
    "code": "OGN",
    "released": "2025-10-31",
    "color": "#f2bd5c",
    "light": "#9a6510"
  },
  {
    "name": "Spiritforged",
    "code": "SFD",
    "released": "2026-02-13",
    "color": "#b9b4c8",
    "light": "#6b6780",
    "logo": "assets/sets/spiritforged.webp"
  },
  {
    "name": "Unleashed",
    "code": "UNL",
    "released": "2026-05-08",
    "color": "#f0568c",
    "light": "#b4235f",
    "logo": "assets/sets/unleashed.webp"
  },
  {
    "name": "Vendetta",
    "code": "VEN",
    "released": "2026-07-31",
    "color": "#ff5a78",
    "light": "#b3123c",
    "logo": "assets/sets/vendetta.webp"
  },
  {
    "name": "Radiance",
    "code": "RAD",
    "released": "2026-10-23",
    "color": "#8fb0ff",
    "light": "#3b58b5",
    "logo": "assets/sets/radiance.webp"
  },
  {
    "name": "Legacy",
    "code": "LGC",
    "released": "2027-01-29",
    "color": "#86a2ff",
    "light": "#3651c9"
  },
  {
    "name": "The Reckoning",
    "code": "",
    "released": "2027-05-01",
    "color": "#ff5a6e",
    "light": "#be123c"
  }
];
