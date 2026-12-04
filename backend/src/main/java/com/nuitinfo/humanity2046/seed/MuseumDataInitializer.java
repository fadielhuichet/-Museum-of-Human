package com.nuitinfo.humanity2046.seed;

import com.nuitinfo.humanity2046.domain.*;
import com.nuitinfo.humanity2046.repository.*;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class MuseumDataInitializer implements CommandLineRunner {

    private final UserAccountRepository userRepo;
    private final CategoryRepository categoryRepo;
    private final ExhibitionRepository exhibitionRepo;
    private final InventionRepository inventionRepo;
    private final TimelineEventRepository timelineRepo;
    private final FutureScenarioRepository scenarioRepo;
    private final ImpactIndicatorRepository impactRepo;
    private final QuizRepository quizRepo;
    private final BadgeRepository badgeRepo;
    private final TimeCapsuleMessageRepository capsuleRepo;
    private final PasswordEncoder passwordEncoder;

    public MuseumDataInitializer(
        UserAccountRepository userRepo,
        CategoryRepository categoryRepo,
        ExhibitionRepository exhibitionRepo,
        InventionRepository inventionRepo,
        TimelineEventRepository timelineRepo,
        FutureScenarioRepository scenarioRepo,
        ImpactIndicatorRepository impactRepo,
        QuizRepository quizRepo,
        BadgeRepository badgeRepo,
        TimeCapsuleMessageRepository capsuleRepo,
        PasswordEncoder passwordEncoder
    ) {
        this.userRepo = userRepo;
        this.categoryRepo = categoryRepo;
        this.exhibitionRepo = exhibitionRepo;
        this.inventionRepo = inventionRepo;
        this.timelineRepo = timelineRepo;
        this.scenarioRepo = scenarioRepo;
        this.impactRepo = impactRepo;
        this.quizRepo = quizRepo;
        this.badgeRepo = badgeRepo;
        this.capsuleRepo = capsuleRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        userRepo.findByEmailIgnoreCase("curator@humanity2046.org").ifPresent(curator -> {
            if (curator.getRole() != Role.ADMIN) {
                curator.setRole(Role.ADMIN);
                userRepo.save(curator);
            }
        });

        if (categoryRepo.count() > 0) {
            return;
        }

        seedUsers();
        seedBadges();

        Category catAi = saveCat("ai-robotics", "Artificial Intelligence & Robotics",
            "Machine reasoning, embodied autonomy, and human-aligned collaborative robotics.", "#22D3EE", "cpu");
        Category catMed = saveCat("medicine-health", "Medicine & Human Health",
            "Genomic editing, mRNA therapeutics, regenerative bioprinting, and equitable care.", "#38BDF8", "heart-pulse");
        Category catSpace = saveCat("space-exploration", "Space Exploration",
            "Reusable orbital transport, deep-space observatories, and off-world habitats.", "#8B5CF6", "orbit");
        Category catEnv = saveCat("environmental-innovation", "Environmental Innovation",
            "Ocean restoration, atmospheric carbon mineralization, and circular biosphere stewardship.", "#10B981", "leaf");
        Category catCities = saveCat("transportation-cities", "Transportation & Smart Cities",
            "Zero-emission transit corridors, sponge cities, and biophilic urban design.", "#06B6D4", "train-front");
        Category catEnergy = saveCat("energy-sustainability", "Energy & Sustainability",
            "Grid-scale storage, next-generation renewables, and compact fusion prototypes.", "#F59E0B", "zap");
        Category catScience = saveCat("science-discoveries", "Science & Human Discoveries",
            "Fundamental physics, protein structure prediction, and quantum sensing.", "#A78BFA", "atom");
        Category catCulture = saveCat("human-culture-society", "Human Culture & Society",
            "Open knowledge commons, endangered language preservation, and civic participation.", "#FBBF24", "globe");

        Exhibition exAi = saveEx("ai-robotics", "Artificial Intelligence & Robotics",
            "From Deep Learning Sparks to Ethical Co-Pilot Systems",
            "Stepping inside the Obsidian Neural Pavilion, visitors trace how neural architectures evolved from narrow pattern recognition into transparent, assistive collaborators.",
            "#22D3EE", "neural-lattice", "/assets/images/room-ai-robotics.jpg", 1, catAi);

        Exhibition exMed = saveEx("medicine-health", "Medicine & Human Health",
            "Rewriting Vulnerability into Longevity",
            "A serene vitrine gallery illuminated in clinical cyan and gold, chronicling the transition from reactive treatment to cellular repair and preventive global care.",
            "#38BDF8", "helix-spire", "/assets/images/room-medicine-health.jpg", 2, catMed);

        Exhibition exSpace = saveEx("space-exploration", "Space Exploration",
            "The Orbital Commons and Beyond",
            "Suspended under cosmic spotlights, precision models chart humanity's expansion from reusable Earth-orbit boosters to sustainable lunar and Martian research outposts.",
            "#8B5CF6", "orbital-ring", "/assets/images/room-space-exploration.jpg", 3, catSpace);

        Exhibition exEnv = saveEx("environmental-innovation", "Environmental Innovation",
            "Repairing the Living Biosphere",
            "Surrounded by bioluminescent aquatic installations, this hall explores the technologies and ecological treaties that turned extraction into planetary regeneration.",
            "#10B981", "biosphere-dome", "/assets/images/room-environment-energy.jpg", 4, catEnv);

        Exhibition exCities = saveEx("transportation-cities", "Transportation & Smart Cities",
            "The Quiet, Breathable Metropolis",
            "Architectural cross-sections reveal how concrete heat islands became porous sponge cities stitched together by autonomous rail and shared mobility.",
            "#06B6D4", "maglev-spine", "/assets/images/room-transport-cities.jpg", 5, catCities);

        Exhibition exEnergy = saveEx("energy-sustainability", "Energy & Sustainability",
            "Abundant Clean Power for Every Community",
            "From plummeting solar costs in the 2010s to simulated 2040s micro-fusion grids, this gallery examines how energy equity reshaped geopolitics and daily dignity.",
            "#F59E0B", "stellarator-core", "/assets/images/room-environment-energy.jpg", 6, catEnergy);

        Exhibition exScience = saveEx("science-discoveries", "Science & Human Discoveries",
            "Listening to the Universe, Decoding Life",
            "Interferometers, protein-folding models, and optical archives show how basic curiosity unlocked answers centuries in the making.",
            "#A78BFA", "wave-horizon", "/assets/images/room-science-society.jpg", 7, catScience);

        Exhibition exCulture = saveEx("human-culture-society", "Human Culture & Society",
            "Memory, Heritage, and Collective Imagination",
            "A contemplative hall celebrating open knowledge, multilingual preservation, and digital civic assemblies that kept technology human-centered.",
            "#FBBF24", "archive-pillar", "/assets/images/room-science-society.jpg", 8, catCulture);

        // 24 Inventions (3 per room: mixing 2006-2025 Historical Facts & 2026-2046 Fictional Scenarios)
        // Room 1: AI & Robotics
        Invention i1 = saveInv("transformer-architecture", "Transformer Neural Architecture", 2017, EraType.HISTORICAL_FACT, exAi, catAi,
            "The self-attention neural architecture that unlocked modern language, vision, and multimodal reasoning.",
            "Earlier sequential models struggled to capture long-range context across text, code, and scientific sequences.",
            "By computing parallel self-attention weights across every token simultaneously, Transformers scaled efficiently across massive datasets.",
            "Catalyzed global breakthroughs in translation, scientific literature synthesis, protein modeling, and assistive software.",
            "Raised urgent debates around energy consumption, data provenance, copyright, and algorithmic bias.",
            "In 2046 archives, the 2017 attention paper is displayed beside tactile Braille-translating glasses worn by students worldwide—reminding visitors that raw scale only mattered once societies demanded transparent, multilingual access.",
            "/assets/images/room-ai-robotics.jpg", true);

        Invention i2 = saveInv("dextrous-tactile-robotics", "Neuro-Tactile Prosthetic Limbs", 2029, EraType.FICTIONAL_FUTURE, exAi, catAi,
            "Imagined 2029 scenario: lightweight robotic prosthetics with bidirectional sensory skin restoring fine touch.",
            "Early prosthetics offered limited grip feedback, causing sensory fatigue and high abandonment rates among amputees.",
            "Soft piezoelectric e-skin arrays translate pressure and temperature into gentle neural pulses decoded by low-power edge AI chips.",
            "In this fictional 2046 future, over four million musicians, surgeons, and elders regain intuitive dexterity without invasive brain implants.",
            "Requires strict open-hardware standards so repairability and software updates never trap patients behind proprietary subscriptions.",
            "Elena, a 58-year-old luthier in Lyon, tunes a cedar cello in 2046 using her left prosthetic hand—feeling the subtle vibration of the string through an open-source tactile firmware maintained by a global cooperative.",
            "/assets/images/room-ai-robotics.jpg", true);

        Invention i3 = saveInv("civic-explainable-auditor", "Civic AI Transparency Ledger", 2038, EraType.FICTIONAL_FUTURE, exAi, catAi,
            "Imagined 2038 scenario: verifiable public audit trails for AI systems used in healthcare, justice, and transit.",
            "Opaque black-box models eroded public trust whenever automated decisions affected loans, triage, or municipal services.",
            "Cryptographic model cards paired with counterfactual explanation engines let citizens inspect why a recommendation was produced.",
            "Restored democratic accountability to automated infrastructure while protecting personal privacy through zero-knowledge proofs.",
            "Over-reliance on audit scores can create false confidence unless paired with human appeal boards and diverse oversight.",
            "At the 2046 Museum Pavilion, visitors test a replica municipal kiosk from Copenhagen where every transit reroute displays a plain-language civic justification in under a second.",
            "/assets/images/room-ai-robotics.jpg", false);

        // Room 2: Medicine & Human Health
        Invention i4 = saveInv("crispr-gene-editing", "CRISPR-Cas9 Precision Gene Editing", 2012, EraType.HISTORICAL_FACT, exMed, catMed,
            "Programmable molecular scissors enabling targeted edits to DNA sequences across living organisms.",
            "Genetic disorders such as sickle cell disease previously had few curative options beyond lifelong symptom management.",
            "A guide RNA directs the Cas9 enzyme to an exact genomic address, allowing scientists to disable, repair, or replace faulty sequences.",
            "Transformed biomedical research and led to the first approved CRISPR-based therapies for inherited blood disorders.",
            "Demands rigorous international bioethics treaties against non-therapeutic germline enhancement and unequal pricing.",
            "Displayed under warm gold light in 2046, the original pipettes sit beside stories of clinics in West Africa and South Asia that turned rare-disease cures into public health programs.",
            "/assets/images/room-medicine-health.jpg", true);

        Invention i5 = saveInv("mrna-programmable-vaccines", "Programmable mRNA Therapeutics", 2020, EraType.HISTORICAL_FACT, exMed, catMed,
            "Rapidly adaptable messenger RNA platforms instructing human cells to build safe immune defenses.",
            "Traditional vaccine development took years of pathogen cultivation, leaving humanity vulnerable to fast-moving outbreaks.",
            "Synthetic mRNA encapsulated in lipid nanoparticles delivers temporary genetic blueprints to ribosomes, training immunity safely.",
            "Saved millions of lives during the COVID-19 pandemic and opened personalized immunotherapy pipelines against cancers.",
            "Highlighted global cold-chain inequities and the critical need for regional manufacturing sovereignty.",
            "In 2046, modular tabletop mRNA printers at regional hospitals trace their lineage directly to the emergency breakthroughs of 2020–2021.",
            "/assets/images/room-medicine-health.jpg", false);

        Invention i6 = saveInv("bioprinted-vascular-organs", "Autologous Bioprinted Organ Scaffolds", 2041, EraType.FICTIONAL_FUTURE, exMed, catMed,
            "Imagined 2041 scenario: patient-derived cellular 3D printing eliminating transplant waiting lists and rejection.",
            "Global donor shortages left hundreds of thousands waiting for kidneys, livers, and heart tissue while requiring lifelong immunosuppressants.",
            "Micro-vascular hydrogel printers layer a patient's own reprogrammed stem cells inside perfusion bioreactors until functional tissue matures.",
            "In this fictional 2046 horizon, waitlists for elective kidney and liver grafts drop by 80% across participating public health networks.",
            "Raises ethical questions on equitable access, biological safety monitoring, and preventing commercial organ tiers.",
            "In 2046, 14-year-old Mateo bikes along Lisbon's riverfront six months after receiving a bioprinted renal patch grown from his own skin cells—no daily anti-rejection pills required.",
            "/assets/images/room-medicine-health.jpg", true);

        // Room 3: Space Exploration
        Invention i7 = saveInv("reusable-orbital-boosters", "Reusable Vertical-Landing Orbital Boosters", 2015, EraType.HISTORICAL_FACT, exSpace, catSpace,
            "Propulsive booster recovery that turned single-use rockets into repeatable orbital ferries.",
            "Discarding multi-million-dollar rocket stages into the ocean made scientific satellites and deep-space missions prohibitively costly.",
            "Grid fins, supersonic retropropulsion, and real-time guidance computers return first-stage boosters precisely to land or ocean pads.",
            "Slashed launch costs per kilogram, democratizing university CubeSats, climate monitoring constellations, and lunar cargo.",
            "Accelerated low-Earth orbit congestion, creating urgent imperatives for debris mitigation and dark-sky preservation.",
            "In the 2046 Space Vault, scorched titanium grid fins from the 2010s hang beside sleek orbital tug blueprints that keep Earth's skies debris-free.",
            "/assets/images/room-space-exploration.jpg", false);

        Invention i8 = saveInv("james-webb-space-telescope", "James Webb Infrared Observatory", 2021, EraType.HISTORICAL_FACT, exSpace, catSpace,
            "Gold-coated segmented space telescope peering into the earliest galaxies and exoplanet atmospheres.",
            "Atmospheric distortion and cosmic dust hid the universe's first stars and the chemical fingerprints of distant worlds.",
            "Unfolding a 6.5-meter beryllium mirror at the Sun-Earth L2 point behind a five-layer sunshield, JWST captures faint infrared light.",
            "Redefined cosmology, revealed early galaxy formation, and detected atmospheric molecules on exoplanets.",
            "Demonstrated how multi-decade international scientific collaboration sustains ambitious curiosity.",
            "Children visiting the 2046 museum trace JWST's hexagonal golden petals alongside newer 2040s interferometers searching nearby biosignatures.",
            "/assets/images/room-space-exploration.jpg", true);

        Invention i9 = saveInv("selene-regolith-biosphere", "Selene Lunar Regolith Closed-Loop Habitat", 2039, EraType.FICTIONAL_FUTURE, exSpace, catSpace,
            "Imagined 2039 scenario: 3D-sintered lunar lava-tube research station recycling 99% of water and air.",
            "Shipping every liter of water and kilogram of radiation shielding from Earth made sustained off-world research impossible.",
            "Solar-concentrator sintering turns lunar dust into radiation-blocking arches while algae-fungal bioreactors regenerate oxygen and nutrients.",
            "Enables permanent international polar research teams studying solar physics, low-gravity medicine, and closed-loop Earth agriculture.",
            "Requires strong planetary protection treaties so celestial bodies remain scientific commons rather than contested extraction zones.",
            "On Lunar Day 1,400 in 2046, botanist Dr. Amara Osei harvests dwarf tomatoes inside Lava Vault B—sending closed-loop soil microbiome lessons back to arid farms in the Sahel.",
            "/assets/images/room-space-exploration.jpg", true);

        // Room 4: Environmental Innovation
        Invention i10 = saveInv("ocean-gyre-autonomous-skimmers", "Autonomous Solar Ocean Plastic Harvesters", 2022, EraType.HISTORICAL_FACT, exEnv, catEnv,
            "Marine cleanup arrays and river-mouth interceptors capturing drifting plastics before they become microplastics.",
            "Millions of tons of persistent polymers accumulated in ocean gyres, choking marine food webs and coastal livelihoods.",
            "Wind- and solar-guided barriers funnel surface plastics toward retention chambers while sonar shields allow marine wildlife to swim safely beneath.",
            "Inspired global river-interception treaties and proved scalable pelagic plastic recovery is technically viable.",
            "Cleanup alone fails without upstream packaging reduction and producer-responsibility laws.",
            "In 2046, recycled ocean-gyre polymers form the structural benches of this very gallery—monuments to the decade rivers were finally sealed against waste.",
            "/assets/images/room-environment-energy.jpg", false);

        Invention i11 = saveInv("basalt-carbon-mineralization", "Ocean-Alkalinity & Basalt Carbon Mineralization", 2034, EraType.FICTIONAL_FUTURE, exEnv, catEnv,
            "Imagined 2034 scenario: accelerated mineralization locking captured CO2 permanently inside volcanic basalt rock.",
            "Even after deep emissions cuts, legacy atmospheric carbon continued driving ocean acidification and extreme heatwaves.",
            "Dissolved CO2-rich water injected into porous subterranean basalt reacts with calcium and magnesium to form solid carbonate stone within months.",
            "In this fictional 2046 scenario, distributed coastal mineralization hubs safely draw down legacy gigatons without leaking reservoirs.",
            "Must never serve as an excuse to delay fossil fuel phase-outs, and demands strict marine ecosystem monitoring.",
            "Visitors touch a core sample from Iceland and Kenya in 2046: dark volcanic stone veined with white chalk—captured twentieth-century smoke turned quietly back into Earth.",
            "/assets/images/room-environment-energy.jpg", true);

        Invention i12 = saveInv("coral-symbiotic-nurseries", "Thermotolerant Coral Micro-Reef Networks", 2043, EraType.FICTIONAL_FUTURE, exEnv, catEnv,
            "Imagined 2043 scenario: probiotic-assisted reef seeding restoring coastal biodiversity and storm buffers.",
            "Marine heatwaves bleached vast stretches of tropical reefs, threatening fisheries for 500 million coastal residents.",
            "Autonomous benthic rovers plant 3D-printed calcium lattices inoculated with heat-resilient algae symbionts along damaged reefs.",
            "Rebuilds fish nurseries and natural wave attenuation across Pacific, Caribbean, and Indian Ocean archipelagos.",
            "Requires careful ecological governance to preserve wild genetic diversity rather than monoculture reefs.",
            "In 2046, coastal students in Fiji pilot underwater reef-tending drones during school field weeks, watching parrotfish return to lagoons silent since 2024.",
            "/assets/images/room-environment-energy.jpg", false);

        // Room 5: Transportation & Smart Cities
        Invention i13 = saveInv("urban-sponge-corridors", "Biophilic Sponge-City Infrastructure", 2023, EraType.HISTORICAL_FACT, exCities, catCities,
            "Permeable urban wetlands, green roofs, and bioswales turning flash floods into cool groundwater reserves.",
            "Impervious asphalt cities suffered deadly urban heat islands and catastrophic stormwater runoff during intense cloudbursts.",
            "Connected retention parks, porous pavements, and shaded tree canopies absorb heavy rainfall and evaporate moisture during heatwaves.",
            "Reduced flood damages and lowered neighborhood summer temperatures by several degrees in pioneering cities.",
            "Requires equitable zoning so climate-cooled green corridors reach working-class districts, not only affluent downtowns.",
            "In 2046, Paris, Singapore, and Medellín showcase their 2020s–2040s transformations from concrete corridors into shaded urban forests where rain feeds neighborhood aquifers.",
            "/assets/images/room-transport-cities.jpg", false);

        Invention i14 = saveInv("hyper-efficient-maglev-commons", "Continental Low-Energy Maglev Spine", 2036, EraType.FICTIONAL_FUTURE, exCities, catCities,
            "Imagined 2036 scenario: superconducting regional maglev lines replacing short-haul regional flights.",
            "Short-haul aviation and highway congestion consumed immense energy and fragmented rural-urban economic opportunity.",
            "High-temperature superconducting magnets fed by solar-rail canopies glide passenger pods smoothly at 500 km/h with minimal friction.",
            "In this fictional 2046 network, cross-border trips take under two hours on 100% renewable electricity, reviving mid-sized towns.",
            "High capital costs require transparent public-transit bonds and protection of surrounding wildlife migration corridors.",
            "A commuter board from 2046 shows seamless night-train and maglev transfers linking Madrid, Lyon, and Milan—turning airport tarmac into community solar orchards.",
            "/assets/images/room-transport-cities.jpg", true);

        Invention i15 = saveInv("adaptive-15min-digital-twins", "Participatory Urban Climate Twins", 2040, EraType.FICTIONAL_FUTURE, exCities, catCities,
            "Imagined 2040 scenario: neighborhood-governed 3D city simulations for transit, shade, and energy sharing.",
            "Top-down urban planning frequently ignored lived resident needs, leading to mismatched transit and heat-exposed streets.",
            "Open-source digital twins combine real-time microclimate sensors with citizen voting tables to test street redesigns before pouring concrete.",
            "Empowered residents to convert surplus parking lanes into micro-clinics, shaded bike boulevards, and elder-friendly plazas.",
            "Sensor networks must strictly anonymize pedestrian movement to prevent municipal surveillance creep.",
            "At the 2046 exhibition, visitors adjust a live neighborhood twin and watch simulated summer pavement temperatures drop as canopy trees replace asphalt.",
            "/assets/images/room-transport-cities.jpg", false);

        // Room 6: Energy & Sustainability
        Invention i16 = saveInv("perovskite-tandem-solar", "Perovskite-Silicon Tandem Solar Cells", 2024, EraType.HISTORICAL_FACT, exEnergy, catEnergy,
            "Dual-layer photovoltaics harvesting a broader spectrum of sunlight at efficiencies surpassing 30%.",
            "Single-junction silicon solar panels faced a theoretical efficiency ceiling, requiring larger land footprints per megawatt.",
            "A thin perovskite top layer absorbs high-energy blue photons while silicon underneath captures red and infrared light.",
            "Accelerated clean electricity deployment across rooftops, agrivoltaic farms, and portable off-grid clinics.",
            "Required solving long-term moisture stability and replacing trace lead compounds with benign alternatives.",
            "By 2046, semi-transparent tandem glass facades power entire hospital wings while letting natural daylight warm indoor courtyards.",
            "/assets/images/room-environment-energy.jpg", false);

        Invention i17 = saveInv("sodium-iron-grid-batteries", "Earth-Abundant Iron-Air & Sodium Grid Storage", 2031, EraType.FICTIONAL_FUTURE, exEnergy, catEnergy,
            "Imagined 2031 scenario: multi-day utility storage built from salt, iron, and water—free of rare conflict minerals.",
            "Wind and solar power needed affordable multi-day storage without straining lithium and cobalt supply chains.",
            "Reversible rusting iron-air cells and sodium-ion packs store surplus midday renewables for cloudy winter weeks at ultra-low cost.",
            "Stabilized 24/7 renewable microgrids across rural islands, agricultural cooperatives, and industrial parks.",
            "End-of-life electrolyte recycling must remain mandatory as gigawatt-hour installations scale globally.",
            "In 2046, an entire coastal town in Senegal runs cleanly through three overcast monsoon days on a modular sodium-iron bank assembled by local technicians.",
            "/assets/images/room-environment-energy.jpg", true);

        Invention i18 = saveInv("compact-stellarator-fusion", "Modular High-Field Compact Fusion Pilot", 2044, EraType.FICTIONAL_FUTURE, exEnergy, catEnergy,
            "Imagined 2044 scenario: net-positive steady-state stellarator reactors delivering dispatchable zero-carbon heat.",
            "Heavy industries like green steel, desalination, and winter district heating demanded continuous high-density clean energy.",
            "3D-twisted high-temperature superconducting magnets confine deuterium-tritium plasma steadily without disruptive current spikes.",
            "In this fictional 2046 milestone, the first coastal fusion-desalination plants deliver both baseload electricity and freshwater.",
            "High engineering complexity means fusion complements—never replaces—rapid solar, wind, and efficiency deployment.",
            "Visitors peer into a full-scale glowing copper-and-steel magnet coil segment from the 2044 Wendelstein-Pacific pilot, humming silently as an emblem of patient science.",
            "/assets/images/room-environment-energy.jpg", true);

        // Room 7: Science & Human Discoveries
        Invention i19 = saveInv("ligo-gravitational-waves", "LIGO Gravitational-Wave Detection", 2015, EraType.HISTORICAL_FACT, exScience, catScience,
            "Laser interferometers measuring spacetime ripples a fraction of a proton's width from colliding black holes.",
            "Electromagnetic telescopes could not observe dark cosmic collisions or peek past dense astrophysical shrouds.",
            "Four-kilometer vacuum arms split laser beams to detect sub-atomic mirror shifts as gravitational waves pass through Earth.",
            "Opened gravitational-wave astronomy, confirming Einstein's century-old prediction and unveiling heavy-element origins.",
            "Demanded astonishing vibration isolation and sustained multi-decade public funding for pure curiosity.",
            "In 2046, school groups listen to converted audio chirps of colliding neutron stars—remembering that listening quietly to the cosmos expands human humility.",
            "/assets/images/room-science-society.jpg", true);

        Invention i20 = saveInv("alphafold-protein-universe", "AI Protein Folding Atlas", 2020, EraType.HISTORICAL_FACT, exScience, catScience,
            "Deep-learning prediction of 3D protein shapes from amino acid sequences across known biology.",
            "Determining a single protein structure experimentally could take years of X-ray crystallography or cryo-EM.",
            "Geometric neural networks infer atomic distances and folding angles, mapping over 200 million protein structures openly.",
            "Accelerated enzyme design for plastic degradation, neglected tropical disease drugs, and structural biology.",
            "Dual-use biosecurity screening remains essential so protein design tools serve health rather than pathogen engineering.",
            "In the 2046 Science Sanctuary, a kinetic crystal sculpture morphs through folding trajectories that once took supercomputers months to approximate.",
            "/assets/images/room-science-society.jpg", false);

        Invention i21 = saveInv("room-temp-quantum-biosensors", "Quantum Diamond Cellular Biosensors", 2037, EraType.FICTIONAL_FUTURE, exScience, catScience,
            "Imagined 2037 scenario: nanoscale diamond defect sensors reading single-cell magnetic and thermal signals.",
            "Early quantum sensors needed bulky liquid-helium cryostats, locking quantum precision inside physics basements.",
            "Nitrogen-vacancy defects in synthetic nanodiamonds remain coherent at body temperature, reporting cellular chemistry optically.",
            "Revealed early-stage neurodegenerative stress and battery degradation years before macroscopic failure.",
            "Requires strict genomic and biometric data ownership laws so sub-cellular diagnostics belong solely to patients.",
            "In 2046, a handheld optical wand scans leaf chlorosis in minutes, bridging quantum mechanics with regenerative farming.",
            "/assets/images/room-science-society.jpg", false);

        // Room 8: Human Culture & Society
        Invention i22 = saveInv("open-collaborative-knowledge", "Global Open Science & Multilingual Commons", 2018, EraType.HISTORICAL_FACT, exCulture, catCulture,
            "Open-access repositories, citizen-science observatories, and community encyclopedias democratizing discovery.",
            "Paywalled journals and single-language dominance excluded millions of researchers, teachers, and curious citizens.",
            "Federated open-data standards, preprint archives, and community translation networks shared findings across borders instantly.",
            "Accelerated pandemic response, biodiversity tracking, and equitable STEM education across every continent.",
            "Sustaining peer-review rigor and combating synthetic misinformation requires active civic stewardship.",
            "In 2046, an interactive wall displays real-time open papers translated simultaneously into 140 languages, including endangered regional dialects.",
            "/assets/images/room-science-society.jpg", false);

        Invention i23 = saveInv("living-language-holo-archives", "Living Indigenous & Endangered Language Vaults", 2033, EraType.FICTIONAL_FUTURE, exCulture, catCulture,
            "Imagined 2033 scenario: community-owned voice, gesture, and ecological-knowledge archives preserving linguistic diversity.",
            "Hundreds of spoken languages carrying irreplaceable botanical and cultural memory risked vanishing within two generations.",
            "Ethical speech synthesis co-governed by elder councils powers interactive storytelling tutors and community radio.",
            "In this fictional 2046 archive, youth revitalize ancestral songs, ecological calendars, and oral histories on their own terms.",
            "Cultural sovereignty laws ensure communities retain full veto power over commercial dataset reuse.",
            "Visitors slip on acoustic headphones in 2046 to hear a grandmother in Oaxaca and her granddaughter co-narrating cloud-forest medicinal names.",
            "/assets/images/room-science-society.jpg", true);

        Invention i24 = saveInv("deliberative-civic-assemblies", "Global Youth & Citizens Future Assemblies", 2045, EraType.FICTIONAL_FUTURE, exCulture, catCulture,
            "Imagined 2045 scenario: sortition-based digital-physical assemblies co-designing 20-year technological charters.",
            "Polarized social media feeds and short election cycles struggled to steward multi-decade issues like AI ethics and climate.",
            "Randomly selected citizen panels supported by neutral evidence briefings deliberate locally and globally on binding guardrails.",
            "Produced the fictional 2045 Intergenerational Accord, embedding long-term ecological rights into municipal budgets.",
            "Success depends on paid civic leave, accessible translation, and protection against algorithmic astroturfing.",
            "Inside the 2046 closing rotunda, visitors read signatures from 10,000 everyday citizens who drafted humanity's next forty-year charter—inviting each visitor to add their own commitment.",
            "/assets/images/room-science-society.jpg", true);

        // Timeline events spanning 2006 to 2046 (clear Historical vs Fictional distinction)
        seedTimeline(catMed, null, 2006, "Induced Pluripotent Stem Cells (iPSCs)",
            "Shinya Yamanaka demonstrates that adult cells can be reprogrammed back into versatile stem cells, transforming regenerative medicine.",
            EraType.HISTORICAL_FACT, "LANDMARK");
        seedTimeline(catCulture, null, 2008, "Global Open Smartphone & Mobile Knowledge Wave",
            "Mobile computing and open web platforms connect billions into shared digital classrooms and real-time citizen journalism.",
            EraType.HISTORICAL_FACT, "MILESTONE");
        seedTimeline(catScience, null, 2012, "Higgs Boson Confirmed at CERN",
            "Thousands of physicists collaborating at the Large Hadron Collider confirm the particle explaining fundamental mass.",
            EraType.HISTORICAL_FACT, "LANDMARK");
        seedTimeline(catMed, i4, 2012, "CRISPR-Cas9 Programmable Gene Editing",
            "Jennifer Doudna and Emmanuelle Charpentier publish programmable RNA-guided genome editing.",
            EraType.HISTORICAL_FACT, "LANDMARK");
        seedTimeline(catScience, i19, 2015, "First Gravitational Wave Detection (LIGO)",
            "Humanity hears spacetime ripples from two colliding black holes 1.3 billion light-years away.",
            EraType.HISTORICAL_FACT, "LANDMARK");
        seedTimeline(catSpace, i7, 2015, "First Orbital Booster Propulsive Landing",
            "Vertical landing of an orbital-class rocket booster marks the dawn of reusable spaceflight.",
            EraType.HISTORICAL_FACT, "MILESTONE");
        seedTimeline(catAi, i1, 2017, "Attention Is All You Need — Transformer Paper",
            "The Transformer architecture reshapes artificial intelligence across language, science, and multimodal synthesis.",
            EraType.HISTORICAL_FACT, "LANDMARK");
        seedTimeline(catMed, i5, 2020, "Global Deployment of mRNA Vaccines",
            "Rapidly engineered mRNA vaccines demonstrate programmable medicine at planetary scale.",
            EraType.HISTORICAL_FACT, "LANDMARK");
        seedTimeline(catSpace, i8, 2021, "James Webb Space Telescope Launch",
            "Infrared deep-space observatory unfolds at L2, revealing the universe's earliest galaxies.",
            EraType.HISTORICAL_FACT, "LANDMARK");
        seedTimeline(catEnergy, i16, 2024, "Clean Energy Surpasses 40% Global Electricity Share (Milestone Era)",
            "Solar, wind, hydro, and tandem photovoltaics accelerate worldwide grid decarbonization.",
            EraType.HISTORICAL_FACT, "MILESTONE");

        // --- Fictional Future Horizon 2026 - 2046 ---
        seedTimeline(catAi, i2, 2029, "Fictional Scenario: Bidirectional Neuro-Tactile Prosthetics",
            "Creative future scenario: open-firmware tactile prosthetics restore fine sensory touch without invasive surgery.",
            EraType.FICTIONAL_FUTURE, "SPECULATIVE");
        seedTimeline(catEnergy, i17, 2031, "Fictional Scenario: Rare-Mineral-Free Grid Storage Rollout",
            "Creative future scenario: iron-air and sodium-ion banks stabilize 24/7 renewable grids across emerging microgrids.",
            EraType.FICTIONAL_FUTURE, "SPECULATIVE");
        seedTimeline(catCulture, i23, 2033, "Fictional Scenario: Sovereign Living Language Archives",
            "Creative future scenario: elder-governed voice archives revitalize hundreds of endangered cultural traditions.",
            EraType.FICTIONAL_FUTURE, "SPECULATIVE");
        seedTimeline(catEnv, i11, 2034, "Fictional Scenario: Basalt Carbon Mineralization Pact",
            "Creative future scenario: coastal hubs permanently lock legacy CO2 inside volcanic carbonate rock.",
            EraType.FICTIONAL_FUTURE, "LANDMARK_FUTURE");
        seedTimeline(catCities, i14, 2036, "Fictional Scenario: Continental Renewable Maglev Spine",
            "Creative future scenario: 500 km/h superconducting rail replaces most short-haul flights across connected regions.",
            EraType.FICTIONAL_FUTURE, "SPECULATIVE");
        seedTimeline(catSpace, i9, 2039, "Fictional Scenario: Selene Polar Lunar Biosphere",
            "Creative future scenario: closed-loop regolith research habitat achieves 99% water and oxygen recycling.",
            EraType.FICTIONAL_FUTURE, "LANDMARK_FUTURE");
        seedTimeline(catMed, i6, 2041, "Fictional Scenario: Autologous Bioprinted Organ Networks",
            "Creative future scenario: patient-cell 3D bioprinting sharply reduces global transplant waitlists.",
            EraType.FICTIONAL_FUTURE, "LANDMARK_FUTURE");
        seedTimeline(catEnergy, i18, 2044, "Fictional Scenario: First Commercial Compact Fusion Desalination",
            "Creative future scenario: steady-state stellarator reactors supply clean baseload heat and coastal freshwater.",
            EraType.FICTIONAL_FUTURE, "LANDMARK_FUTURE");
        seedTimeline(catCulture, i24, 2046, "Fictional Scenario: The 2046 Intergenerational Digital Museum Opens",
            "Creative future scenario: humanity gathers across continents to reflect on 40 years of shared resilience and ask what comes next.",
            EraType.FICTIONAL_FUTURE, "LANDMARK_FUTURE");

        // Future Simulator Scenarios ("What If Machine")
        seedScenario("universal-clean-energy",
            "What if abundant clean energy became universally accessible by 2040?",
            "Universal Clean Energy Equity",
            "Hypothetical scenario modeling how near-zero-marginal-cost solar, multi-day iron-air storage, and pilot fusion transform food security, water access, and geopolitics.",
            "Desalination becomes affordable for arid coastal cities; indoor vertical farming reduces fertilizer runoff; clinics and rural schools gain 24/7 reliable cold-chain refrigeration; fossil-fuel import dependencies dissolve.",
            "Jevons paradox rebound energy consumption; land-use conflicts if transmission corridors bypass indigenous or ecological lands; acute copper/grid-transformer bottlenecks without circular recycling.",
            "Grid Storage Capacity|Clean Energy Sharing Treaties|Circular Mineral Recycling",
            "Energy & Equity");

        seedScenario("permanent-mars-cities",
            "What if humans established permanent self-sustaining cities on Mars?",
            "Multi-Planetary Civic Frontier",
            "Hypothetical scenario exploring life inside subterranean Martian domes and how closed-loop survival reshapes human identity and governance.",
            "Extreme closed-loop water, protein, and soil engineering spins back breakthroughs for desert agriculture on Earth; inspires global youth toward physics, biology, and peaceful cooperation.",
            "Severe bone density and radiation health hazards; psychological isolation; risk of corporate feudalism or neo-colonial governance off-world if space law lags behind engineering.",
            "Radiation Shielding Tech|Closed-Loop Biospheres|Interplanetary Civic Charter",
            "Space & Governance");

        seedScenario("ai-eliminates-genetic-disease",
            "What if AI and precision medicine eliminated major inherited diseases?",
            "The Post-Hereditary Disease Horizon",
            "Hypothetical scenario tracing AI-designed CRISPR therapies and autologous organ repair becoming standard public healthcare.",
            "Millions of families spared devastating genetic conditions; preventive metabolic diagnostics extend healthy lifespan; automated translation brings specialist diagnostics to remote clinics.",
            "Widening longevity gap if therapies remain luxury products; irreversible pressure toward cosmetic genetic enhancement; algorithmic triage biases if training datasets lack global diversity.",
            "Public Biotech Commons|Diagnostic Equity Index|Bioethics Enforcement",
            "Medicine & Ethics");

        seedScenario("plastic-free-oceans",
            "What if global oceans became virtually free of macro- and microplastics?",
            "The Regenerated Blue Commons",
            "Hypothetical scenario combining binding polymer reduction, enzymatic upcycling, and autonomous river-mouth interception.",
            "Coral reefs, sea turtles, and pelagic food webs rebound; microplastic bioaccumulation drops in coastal food chains; regenerative kelp farming restores marine carbon sinks and coastal jobs.",
            "Short-term supply-chain cost increases for sterile medical packaging; greenwashing by bioplastics that only degrade in industrial facilities; enforcement gaps on high-seas fishing gear.",
            "Upstream Material Bans|Enzymatic Recycling|Marine Protected Corridors",
            "Environment & Oceans");

        // Hall of Human Impact Indicators (Explicit OBSERVED_HISTORICAL vs SIMULATED_PROJECTION)
        seedImpact("Clean Energy", "Global Renewable Electricity Share", 2006, 18.2, "%", DataNature.OBSERVED_HISTORICAL, "Historical baseline era estimate reflecting hydro and early wind/solar.");
        seedImpact("Clean Energy", "Global Renewable Electricity Share", 2016, 24.1, "%", DataNature.OBSERVED_HISTORICAL, "Observed utility expansion led by plummeting PV module costs.");
        seedImpact("Clean Energy", "Global Renewable Electricity Share", 2025, 41.0, "%", DataNature.OBSERVED_HISTORICAL, "Observed transition milestone across solar, wind, and hydro.");
        seedImpact("Clean Energy", "Global Renewable Electricity Share", 2036, 72.0, "%", DataNature.SIMULATED_PROJECTION, "Fictional 2046 museum simulation assuming accelerated grid storage.");
        seedImpact("Clean Energy", "Global Renewable Electricity Share", 2046, 91.0, "%", DataNature.SIMULATED_PROJECTION, "Fictional 2046 museum projection integrating solar, wind, and fusion.");

        seedImpact("Medicine & Health", "Preventable Rare Genetic Disease Burden (Index 100=2006)", 2006, 100.0, "idx", DataNature.OBSERVED_HISTORICAL, "Indexed baseline prior to CRISPR and programmable mRNA platforms.");
        seedImpact("Medicine & Health", "Preventable Rare Genetic Disease Burden (Index 100=2006)", 2016, 94.0, "idx", DataNature.OBSERVED_HISTORICAL, "Early genomic screening and targeted biologics era.");
        seedImpact("Medicine & Health", "Preventable Rare Genetic Disease Burden (Index 100=2006)", 2025, 81.0, "idx", DataNature.OBSERVED_HISTORICAL, "First approved CRISPR and mRNA immunotherapy rollouts.");
        seedImpact("Medicine & Health", "Preventable Rare Genetic Disease Burden (Index 100=2006)", 2036, 48.0, "idx", DataNature.SIMULATED_PROJECTION, "Fictional simulation modeling equitable open-clinic gene repair.");
        seedImpact("Medicine & Health", "Preventable Rare Genetic Disease Burden (Index 100=2006)", 2046, 22.0, "idx", DataNature.SIMULATED_PROJECTION, "Fictional 2046 projection combining AI molecular design & bioprinting.");

        seedImpact("Space Exploration", "Cost to Low-Earth Orbit (Relative Index, 2006=100)", 2006, 100.0, "idx", DataNature.OBSERVED_HISTORICAL, "Expendable heavy-lift rocket era baseline.");
        seedImpact("Space Exploration", "Cost to Low-Earth Orbit (Relative Index, 2006=100)", 2016, 38.0, "idx", DataNature.OBSERVED_HISTORICAL, "Early reusable first-stage booster era.");
        seedImpact("Space Exploration", "Cost to Low-Earth Orbit (Relative Index, 2006=100)", 2025, 16.0, "idx", DataNature.OBSERVED_HISTORICAL, "High-cadence orbital launch vehicles.");
        seedImpact("Space Exploration", "Cost to Low-Earth Orbit (Relative Index, 2006=100)", 2036, 5.5, "idx", DataNature.SIMULATED_PROJECTION, "Fictional simulation assuming fully reusable orbital ferries.");
        seedImpact("Space Exploration", "Cost to Low-Earth Orbit (Relative Index, 2006=100)", 2046, 2.2, "idx", DataNature.SIMULATED_PROJECTION, "Fictional 2046 projection enabling routine lunar research shuttles.");

        seedImpact("Environment", "Annual Ocean Plastic Inflow (Relative Index, 2006=100)", 2006, 82.0, "idx", DataNature.OBSERVED_HISTORICAL, "Pre-peak global single-use polymer production period.");
        seedImpact("Environment", "Annual Ocean Plastic Inflow (Relative Index, 2006=100)", 2016, 108.0, "idx", DataNature.OBSERVED_HISTORICAL, "Rising coastal plastic leakage period.");
        seedImpact("Environment", "Annual Ocean Plastic Inflow (Relative Index, 2006=100)", 2025, 96.0, "idx", DataNature.OBSERVED_HISTORICAL, "Early river-interceptor & packaging treaty era.");
        seedImpact("Environment", "Annual Ocean Plastic Inflow (Relative Index, 2006=100)", 2036, 34.0, "idx", DataNature.SIMULATED_PROJECTION, "Fictional simulation modeling binding circular material laws.");
        seedImpact("Environment", "Annual Ocean Plastic Inflow (Relative Index, 2006=100)", 2046, 9.0, "idx", DataNature.SIMULATED_PROJECTION, "Fictional 2046 projection reflecting river sealing & enzymatic recycling.");

        // Quizzes
        seedQuizzes(exAi, exMed, exSpace, exEnv);

        // Starter Time Capsule Messages
        seedCapsule("Lina M. — Lyon", "Climate & Oceans",
            "I hope by 2046 our grandchildren swim in rivers clean enough to drink from, and remember our generation not for what we broke, but for what we repaired together.", true);
        seedCapsule("Tariq A. — Tunis", "Equitable Science",
            "May the medical breakthroughs of the next twenty years belong to rural clinics as quickly as major capitals. Curiosity only shines when shared.", true);
        seedCapsule("Sora K. — Kyoto", "Culture & AI",
            "Teach our machines to amplify human empathy, preserve endangered voices, and protect the quiet beauty of unhurried craftsmanship.", false);
    }

    private void seedUsers() {
        UserAccount admin = new UserAccount();
        admin.setEmail("curator@humanity2046.org");
        admin.setDisplayName("Chief Curator Elena Vance");
        admin.setPasswordHash(passwordEncoder.encode("curator2046"));
        admin.setRole(Role.ADMIN);
        userRepo.save(admin);

        UserAccount visitor = new UserAccount();
        visitor.setEmail("visitor@humanity2046.org");
        visitor.setDisplayName("Alex Mercer");
        visitor.setPasswordHash(passwordEncoder.encode("visitor2046"));
        visitor.setRole(Role.VISITOR);
        userRepo.save(visitor);
    }

    private void seedBadges() {
        saveBadge("FIRST_DISCOVERY", "First Spark", "Opened your first invention dossier inside HUMANITY 2046.", "sparkles", "#22D3EE");
        saveBadge("TIME_TRAVELER", "Chrono Bridge", "Explored both verified history (2006–2025) and fictional 2046 scenarios.", "compass", "#8B5CF6");
        saveBadge("GALLERY_VOYAGER", "Gallery Voyager", "Visited at least 4 distinct thematic exhibition rooms.", "layers", "#38BDF8");
        saveBadge("GRAND_CURATOR", "Grand Archivist", "Completed a tour through all 8 exhibition wings of the museum.", "award", "#F59E0B");
        saveBadge("MEMORY_KEEPER", "Memory Keeper", "Saved 3 or more inventions to your personal Museum Passport.", "bookmark", "#10B981");
        saveBadge("FUTURE_SCHOLAR", "Future Scholar", "Completed an interactive exhibition quiz in the museum.", "graduation-cap", "#FBBF24");
    }

    private void saveBadge(String code, String title, String desc, String icon, String color) {
        Badge b = new Badge();
        b.setCode(code);
        b.setTitle(title);
        b.setDescription(desc);
        b.setCriteriaType(code);
        b.setIconKey(icon);
        b.setAccentColor(color);
        badgeRepo.save(b);
    }

    private Category saveCat(String slug, String name, String desc, String color, String icon) {
        Category c = new Category();
        c.setSlug(slug);
        c.setName(name);
        c.setDescription(desc);
        c.setAccentColor(color);
        c.setIconKey(icon);
        return categoryRepo.save(c);
    }

    private Exhibition saveEx(String slug, String title, String subtitle, String summary,
                              String color, String motif, String img, int order, Category cat) {
        Exhibition e = new Exhibition();
        e.setSlug(slug);
        e.setTitle(title);
        e.setSubtitle(subtitle);
        e.setAtmosphereSummary(summary);
        e.setThemeColor(color);
        e.setVisualMotif(motif);
        e.setHeroImageUrl(img);
        e.setDisplayOrder(order);
        e.setFeatured(true);
        e.setCategory(cat);
        return exhibitionRepo.save(e);
    }

    private Invention saveInv(String slug, String title, int year, EraType era, Exhibition ex, Category cat,
                              String summary, String problem, String how, String impact, String ethics, String story,
                              String img, boolean featured) {
        Invention i = new Invention();
        i.setSlug(slug);
        i.setTitle(title);
        i.setDiscoveryYear(year);
        i.setEraType(era);
        i.setExhibition(ex);
        i.setCategory(cat);
        i.setSummary(summary);
        i.setProblemSolved(problem);
        i.setHowItWorks(how);
        i.setHumanImpact(impact);
        i.setEthicsChallenges(ethics);
        i.setStory2046(story);
        i.setImageUrl(img);
        i.setFeatured(featured);
        return inventionRepo.save(i);
    }

    private void seedTimeline(Category cat, Invention inv, int year, String title, String desc, EraType era, String level) {
        TimelineEvent ev = new TimelineEvent();
        ev.setCategory(cat);
        ev.setInvention(inv);
        ev.setYear(year);
        ev.setTitle(title);
        ev.setDescription(desc);
        ev.setEraType(era);
        ev.setSignificanceLevel(level);
        timelineRepo.save(ev);
    }

    private void seedScenario(String slug, String question, String title, String summary,
                              String positives, String risks, String vars, String tag) {
        FutureScenario s = new FutureScenario();
        s.setSlug(slug);
        s.setPromptQuestion(question);
        s.setTitle(title);
        s.setSummary(summary);
        s.setPositiveImpacts(positives);
        s.setRisksAndChallenges(risks);
        s.setKeyVariables(vars);
        s.setDomainTag(tag);
        s.setHypothetical(true);
        scenarioRepo.save(s);
    }

    private void seedImpact(String domain, String label, int year, double val, String unit, DataNature nature, String note) {
        ImpactIndicator ind = new ImpactIndicator();
        ind.setDomain(domain);
        ind.setMetricLabel(label);
        ind.setYear(year);
        ind.setValue(val);
        ind.setUnit(unit);
        ind.setDataNature(nature);
        ind.setMethodologyNote(note);
        impactRepo.save(ind);
    }

    private void seedQuizzes(Exhibition exAi, Exhibition exMed, Exhibition exSpace, Exhibition exEnv) {
        Quiz q1 = new Quiz();
        q1.setSlug("ai-and-ethics-2046");
        q1.setTitle("Minds & Machines: 2006–2046");
        q1.setDescription("Test your grasp of real AI foundations and the museum's fictional 2046 human-aligned robotics scenarios.");
        q1.setDifficulty("EXPLORER");
        q1.setExhibition(exAi);
        addQ(q1, "Which 2017 architecture enabled parallel self-attention across long sequences?",
            List.of("Transformer Architecture", "Vacuum Tube Logic", "Punched Card Loops", "Analog Perceptron"),
            0, "The 2017 Transformer paper introduced parallel self-attention, powering modern multimodal AI.", 1);
        addQ(q1, "In the museum's fictional 2038 Civic AI Transparency Ledger scenario, how is trust strengthened?",
            List.of("By hiding algorithms completely", "By providing verifiable counterfactual explanations and appeal boards", "By removing human oversight", "By charging citizens per query"),
            1, "Transparency requires inspectable reasoning alongside human appeal mechanisms.", 2);
        addQ(q1, "What ethical risk accompanies neuro-tactile prosthetics in the 2046 gallery?",
            List.of("Excessive gravity", "Proprietary firmware lock-in trapping patients", "Too much sunlight", "Lack of ocean coral"),
            1, "Open-hardware and open-firmware standards protect patients from vendor abandonment.", 3);
        quizRepo.save(q1);

        Quiz q2 = new Quiz();
        q2.setSlug("living-medicine-quiz");
        q2.setTitle("Cellular Frontiers: Medicine & Health");
        q2.setDescription("Explore verified genomic breakthroughs alongside speculative 2040s regenerative medicine.");
        q2.setDifficulty("CURATOR");
        q2.setExhibition(exMed);
        addQ(q2, "Which 2012 discovery gave scientists programmable RNA-guided molecular scissors?",
            List.of("CRISPR-Cas9", "Steam Sterilization", "Penicillin Mold", "X-Ray Tubes"),
            0, "CRISPR-Cas9 enabled targeted genome editing and led to approved inherited blood disorder therapies.", 1);
        addQ(q2, "Why does the fictional 2041 Autologous Bioprinted Organ scenario reduce rejection?",
            List.of("It uses steel frames", "It prints tissue from the patient's own reprogrammed cells", "It skips vascular channels", "It stores organs in orbit"),
            1, "Patient-derived cells match the recipient's immune profile, reducing dependence on immunosuppressants.", 2);
        quizRepo.save(q2);

        Quiz q3 = new Quiz();
        q3.setSlug("cosmos-and-climate-quiz");
        q3.setTitle("Earth & Orbit Stewardship");
        q3.setDescription("Connect space observatories, reusable rockets, and ocean-biosphere restoration.");
        q3.setDifficulty("VOYAGER");
        q3.setExhibition(exSpace);
        addQ(q3, "At which orbital location does the James Webb Space Telescope operate?",
            List.of("Low Earth Orbit", "Sun-Earth Lagrange Point L2", "Martian Equator", "Lunar South Pole"),
            1, "JWST orbits around the Sun-Earth L2 point roughly 1.5 million km from Earth.", 1);
        addQ(q3, "In the museum's fictional basalt mineralization scenario, what happens to captured CO2?",
            List.of("It evaporates back next week", "It reacts underground with basalt to become solid carbonate stone", "It is dumped in landfills", "It turns into plastic"),
            1, "Mineralization locks carbon permanently as stable carbonate rock inside volcanic basalt.", 2);
        quizRepo.save(q3);

        Quiz q4 = new Quiz();
        q4.setSlug("biosphere-repair-quiz");
        q4.setTitle("Biosphere Repair & Clean Energy");
        q4.setDescription("Evaluate how real clean-tech baselines scale into 2046 sustainability scenarios.");
        q4.setDifficulty("EXPLORER");
        q4.setExhibition(exEnv);
        addQ(q4, "Why does the museum pair ocean plastic harvesters with upstream packaging laws?",
            List.of("Harvesters alone cannot stop continuous river inflows", "Plastic floats indefinitely without currents", "Rivers produce solar panels", "Harvesters require coal"),
            0, "Stopping plastic at river mouths and reducing single-use production is essential alongside ocean cleanup.", 1);
        addQ(q4, "In the Hall of Human Impact, how are 2026–2046 figures labeled?",
            List.of("As guaranteed historical facts", "Explicitly as fictional/simulated projections", "As financial stock tips", "Unlabeled guesses"),
            1, "HUMANITY 2046 clearly distinguishes 2006–2025 observed facts from 2026–2046 simulated scenarios.", 2);
        quizRepo.save(q4);
    }

    private void addQ(Quiz quiz, String prompt, List<String> opts, int correct, String exp, int order) {
        QuizQuestion q = new QuizQuestion();
        q.setQuiz(quiz);
        q.setPrompt(prompt);
        q.setOptions(opts);
        q.setCorrectIndex(correct);
        q.setExplanation(exp);
        q.setDisplayOrder(order);
        quiz.getQuestions().add(q);
    }

    private void seedCapsule(String alias, String theme, String text, boolean featured) {
        TimeCapsuleMessage m = new TimeCapsuleMessage();
        m.setAuthorAlias(alias);
        m.setFocusTheme(theme);
        m.setMessage(text);
        m.setFeatured(featured);
        capsuleRepo.save(m);
    }
}
