package bf.noodo.api.common;

import bf.noodo.api.epargne.*;
import bf.noodo.api.identity.*;
import bf.noodo.api.journal.*;
import bf.noodo.api.tiers.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.time.LocalDate;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {
    private final UtilisateurRepository userRepo;
    private final OperationRepository opRepo;
    private final TiersRepository tiersRepo;
    private final FactureRepository factureRepo;
    private final BudgetRepository budgetRepo;
    private final NoeudRepository noeudRepo;
    private final PasswordEncoder encoder;

    @Override
    public void run(String... args) {
        if (userRepo.existsByTelephone("+22670000001")) return;

        // 1. Compte de démo MOA : Mme OUATTARA Chaïda (QUALISER)
        Utilisateur chaida = userRepo.save(Utilisateur.builder()
                .nom("OUATTARA").prenom("Chaïda")
                .telephone("+22670000001")
                .motDePasseHash(encoder.encode("Qualiser2026"))
                .offre("GRATUIT").role("UTILISATRICE").build());

        // 2. Opérations du journal ("J'ai reçu" / "J'ai payé")
        opRepo.save(Operation.builder().uuidClient(UUID.randomUUID().toString()).utilisateurId(chaida.getId())
                .dateOp(LocalDate.now()).libelle("Vente 15 plats riz gras sur place").sens("RECU")
                .montantFcfa(45000L).categorie("Ventes sur place").moyenPaiement("ESPECES").statut("CONFIRME").build());

        opRepo.save(Operation.builder().uuidClient(UUID.randomUUID().toString()).utilisateurId(chaida.getId())
                .dateOp(LocalDate.now()).libelle("Livraison plateaux repas midi (Coris)").sens("RECU")
                .montantFcfa(75000L).categorie("Livraison").moyenPaiement("MOBILE_MONEY").statut("CONFIRME").build());

        opRepo.save(Operation.builder().uuidClient(UUID.randomUUID().toString()).utilisateurId(chaida.getId())
                .dateOp(LocalDate.now()).libelle("Achat 2 sacs de riz + huile + condiments").sens("PAYE")
                .montantFcfa(82000L).categorie("Courses & Ingrédients").moyenPaiement("ESPECES").statut("CONFIRME").build());

        // 3. Budget avec alerte Orange (82 000 / 100 000 = 82 %)
        budgetRepo.save(Budget.builder().utilisateurId(chaida.getId())
                .categorie("Courses & Ingrédients").plafondFcfa(100000L).build());

        // 4. Tiers & Factures (dont 1 en retard)
        Tiers sonabel = tiersRepo.save(Tiers.builder().utilisateurId(chaida.getId())
                .type("CLIENT").nom("SONABEL Direction").telephone("+22625306100").formule("TRAITEUR").build());
        factureRepo.save(Facture.builder().utilisateurId(chaida.getId()).tiersId(sonabel.getId())
                .tiersNom(sonabel.getNom()).typeTiers("CLIENT").reference("FAC-2026-012")
                .echeance(LocalDate.now().minusDays(3)).montantTotal(100000L).montantPaye(50000L).build());

        Tiers traore = tiersRepo.save(Tiers.builder().utilisateurId(chaida.getId())
                .type("CLIENT").nom("Mme Traoré (Abonnement)").telephone("+22676543210").formule("ABONNEMENT").build());
        factureRepo.save(Facture.builder().utilisateurId(chaida.getId()).tiersId(traore.getId())
                .tiersNom(traore.getNom()).typeTiers("CLIENT").reference("FAC-2026-015")
                .echeance(LocalDate.now().plusDays(5)).montantTotal(35000L).montantPaye(0L).build());

        // 5. Nœuds d'épargne déclaratifs (2/2 en offre Gratuite)
        noeudRepo.save(NoeudEpargne.builder().utilisateurId(chaida.getId()).type("NOEUD")
                .nom("Nœud : Nouvel équipement cuisine").objectifFcfa(150000L).montantEpargne(90000L)
                .dateEcheance(LocalDate.now().plusMonths(3)).build());

        noeudRepo.save(NoeudEpargne.builder().utilisateurId(chaida.getId()).type("NOEUD")
                .nom("Nœud : Fonds Santé Famille").objectifFcfa(50000L).montantEpargne(25000L)
                .dateEcheance(LocalDate.now().plusMonths(2)).build());
    }
}
