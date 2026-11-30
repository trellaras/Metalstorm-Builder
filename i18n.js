(function(){
var D=[
["Ελαφρύ μαχητικό","Light Fighter"],["Μεσαίο μαχητικό","Medium Fighter"],["Βαρύ μαχητικό","Heavy Fighter"],["Αναχαιτιστικό","Interceptor"],["Επίθεσης","Attack"],
["Ευελιξία","Agility"],["Άμυνα","Defense"],["Κινητήρας","Engine"],["Όπλα","Weapons"],
["Άτρακτος (Fuselage)","Fuselage"],["Κινητήρες (Engines)","Engines"],["Αβιονικά (Avionics)","Avionics"],
["Επιβίωση","Survivability"],["Ζωή (Health)","Health"],["Τελική ταχύτητα","Top speed"],["Τελική με afterburner","Top speed (afterburner)"],
["Επιτάχυνση με afterburner","Acceleration (afterburner)"],["Επιτάχυνση","Acceleration"],["Ταχύτητα ανόδου","Climb speed"],
["Καύσιμο afterburner","Afterburner fuel"],["Αναπλήρωση καυσίμου","Fuel regeneration"],["Ρυθμός στροφής (ideal)","Turn rate (ideal)"],
["Εύρος ideal στροφής","Ideal turn range"],["Στροφή σε τελική","Turn rate at top speed"],["Απόκριση στροφής","Turn responsiveness"],
["Αντίμετρα","Countermeasures"],["Διάρκεια flare","Flare duration"],["Αισθητήρες","Sensors"],["Εμβέλεια εντοπισμού","Detection range"],
["Εμβέλεια ραντάρ","Radar range"],["Κώνος ραντάρ","Radar cone"],["Προειδοποίηση lock","Lock warning"],["Προειδοποίηση πυραύλου","Missile warning"],
["Όλα","All"],["Δεν βρέθηκε αεροπλάνο.","No aircraft found."],[" αεροπλάνα · "," aircraft · "],
["Ανέβασε το αεροπλάνο στο level ","Raise the aircraft to level "],[" για να ξεκλειδώσει."," to unlock."],
["— Χωρίς mod —","— No mod —"],[" (ήδη στο άλλο slot)"," (already in the other slot)"],["ξεκλειδώνει στο level ","unlocks at level "],
["Πάτα στα κουτάκια για να διαλέξεις upgrades. Από το level 5 και μετά διαλέγεις A ή B.","Tap the boxes to choose upgrades. From level 5 onward you choose A or B."],
["Τι έχεις διαλέξει","What you picked"],["(↓ καλύτερο)","(↓ better)"],["Άλλα από upgrades","Other upgrade bonuses"],
["Πύραυλος","Missile"],["Ζημιά","Damage"],["Ideal εμβ.","Ideal range"],["Εμβ.","Range"],["Γωνία","Angle"],["Κανόνι","Cannon"],["Ρουκέτες","Rockets"],
["Level αεροπλάνου","Aircraft level"],
["Το level ανεβάζει από μόνο του τη ζωή του αεροπλάνου (Aircraft track) και ξεκλειδώνει τα upgrades και τα slots των mods (16, 20).","Level automatically raises aircraft health (Aircraft track) and unlocks upgrades and mod slots (16, 20)."],
["Καθαρισμός","Clear"],["Δεν υπάρχουν δεδομένα upgrades για αυτό το αεροπλάνο στο playmetalstorm.com.","No upgrade data for this aircraft on playmetalstorm.com."],
[" · Δυσκολία "," · Difficulty "],["Αντοχή","Durability"],["Ταχύτητα","Speed"],
["Υπολογισμός με τα bonus υπό συνθήκη","Include conditional bonuses"],["π.χ. κοντά στο έδαφος, καύσιμο κάτω από 50%","e.g. near the ground, fuel below 50%"],
["Αφαίρεση mods","Remove mods"],["Στατιστικά","Stats"],["Βάση (wiki)","Base (wiki)"],["Χειροτέρευση","Worse"],["Υπό συνθήκη","Conditional"],
["Εφέ mods","Mod effects"],["Διάλεξε mods για να δεις τα εφέ τους.","Pick mods to see their effects."],["Οπλισμός","Weapons"],
["Χρωματιστές τιμές: μαζί με τα upgrades όπλων","Colored values: including weapon upgrades"],[" και το Improved Targeting"," and Improved Targeting"],
["Ικανότητες","Abilities"],["Βασικά στατιστικά","Base stats"],["Πίσω","Back"],["Αναζήτηση αεροπλάνου…","Search aircraft…"],["Δεδομένα","Data"],
["Αποθηκευμένα builds","Saved builds"],["Όνομα build…","Build name…"],["Αποθήκευση","Save build"],["Φόρτωση","Load"],["Άνοιγμα","Open"],
["Δεν υπάρχουν αποθηκευμένα builds για αυτό το αεροπλάνο.","No saved builds for this aircraft yet."],["Δεν έχεις αποθηκεύσει builds ακόμα.","No saved builds yet."],
["Εξαγωγή αρχείου","Export file"],["Εισαγωγή αρχείου","Import file"],
["+1 flare · Cooldown −{v}% · διάρκεια εφέ flare 1.25s","+1 flare · Cooldown −$1% · flare effect duration 1.25s"],
["+1 flare, μικρότερο cooldown, διάρκεια flare 1.25s","+1 flare, shorter cooldown, flare duration 1.25s"],
["+{v} θωράκιση ανά kill","+$1 armor per kill"],
["Turn rate όταν είσαι μέχρι 150m από το έδαφος","Turn rate when within 150m of the ground"],
["Όσο ρίχνεις flares ο εχθρός δεν κλειδώνει πυραύλους (0.4s) και μειώνεται το gun lead του (1.5s)","While you drop flares, the enemy can't lock missiles (0.4s) and their gun lead is reduced (1.5s)"],
["Όταν το καύσιμο είναι κάτω από 50%: max speed +10%, acceleration +10–30%","When fuel is below 50%: max speed +10%, acceleration +10–30%"],
["Εχθρικό gun lead range −{v}% όσο ρίχνεις flares","Enemy gun lead range −$1% while you drop flares"],
["Ζημιά από πυραύλους/ρουκέτες −{v}%","Damage from missiles/rockets −$1%"],
["Ζημιά κανονιού +{v}% σε στόχο <30% HP","Cannon damage +$1% on targets below 30% HP"],
["Ζημιά κανονιού όταν ο στόχος έχει κάτω από 30% ζωή","Cannon damage when the target is below 30% health"],
["Κατανάλωση afterburner −{v}%","Afterburner consumption −$1%"],
["Λιγότερη απώλεια ταχύτητας στις στροφές, όταν είσαι στο Ideal Turn Speed ή πάνω","Less speed loss in turns when at or above Ideal Turn Speed"],
["Λιγότερη ζημιά από πυραύλους και ρουκέτες","Less damage from missiles and rockets"],
["Λιγότερη κατανάλωση καυσίμου afterburner","Lower afterburner fuel consumption"],
["Με καύσιμο κάτω από 50%: max speed +10% · acceleration +{v}%","With fuel below 50%: max speed +10% · acceleration +$1%"],
["Μείωση επιβράδυνσης στη στροφή −{v}%","Reduced deceleration in turns −$1%"],
["Προσωρινή θωράκιση σε κάθε kill (έως 75% του max HP, −1 HP/sec)","Temporary armor on every kill (up to 75% of max HP, −1 HP/sec)"],
["Ταχύτερο κλείδωμα, μεγαλύτερη γωνία κλειδώματος, μεγαλύτερο rocket lead","Faster lock, wider lock angle, larger rocket lead"],
["ανά kill","per kill"],["καύσιμο <50%","fuel <50%"],["μόνο vs πυραύλους/ρουκέτες","only vs missiles/rockets"],["≤150m από έδαφος","≤150m from ground"]
];
var NUM='(-?[\\d.]+|\\{v\\d?\\})';
var RX=D.sort(function(a,b){return b[0].length-a[0].length;}).map(function(p){
  var parts=p[0].split(/\{v\d?\}/).map(function(x){return x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');});
  return [new RegExp(parts.join(NUM),'g'),p[1]];
});
window.GA_I18N={GRX:/[\u0370-\u03ff]/,trs:function(s){RX.forEach(function(r){s=s.replace(r[0],r[1]);});return s;}};
})();
