package bf.noodo.api.epargne;

import bf.noodo.api.identity.Utilisateur;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class EpargneController {
    private final NoeudRepository noeudRepo;
    private final BudgetRepository budgetRepo;

    @GetMapping("/noeuds")
    public List<NoeudEpargne> listerNoeuds(@AuthenticationPrincipal Utilisateur u) {
        return noeudRepo.findByUtilisateurIdOrderByIdDesc(u.getId());
    }

    @PostMapping("/noeuds")
    public ResponseEntity<NoeudEpargne> creerNoeud(@AuthenticationPrincipal Utilisateur u, @Valid @RequestBody NoeudReq req) {
        String type = req.getType() != null ? req.getType() : "NOEUD";
        if ("GRATUIT".equals(u.getOffre())) {
            long actifs = noeudRepo.countByUtilisateurIdAndTypeAndActifTrue(u.getId(), type);
            int max = "TONTINE".equals(type) ? 1 : 2;
            if (actifs >= max) {
                throw new IllegalStateException("Limite atteinte en offre Gratuite (" + max + "). Passez en Premium.");
            }
        }
        NoeudEpargne n = noeudRepo.save(NoeudEpargne.builder()
                .utilisateurId(u.getId()).type(type).nom(req.getNom())
                .objectifFcfa(req.getObjectifFcfa()).dateEcheance(req.getDateEcheance()).build());
        return ResponseEntity.status(HttpStatus.CREATED).body(n);
    }

    @PostMapping("/noeuds/{id}/versements")
    public ResponseEntity<NoeudEpargne> declarerVersement(@AuthenticationPrincipal Utilisateur u,
                                                          @PathVariable Long id,
                                                          @Valid @RequestBody VersementReq req) {
        NoeudEpargne n = noeudRepo.findById(id)
                .filter(x -> x.getUtilisateurId().equals(u.getId()))
                .orElseThrow(() -> new IllegalArgumentException("Nœud introuvable."));
        n.setMontantEpargne(n.getMontantEpargne() + req.getMontantFcfa());
        return ResponseEntity.ok(noeudRepo.save(n));
    }

    @GetMapping("/budgets")
    public List<Budget> listerBudgets(@AuthenticationPrincipal Utilisateur u) {
        return budgetRepo.findByUtilisateurId(u.getId());
    }

    @PostMapping("/budgets")
    public ResponseEntity<Budget> creerBudget(@AuthenticationPrincipal Utilisateur u, @Valid @RequestBody BudgetReq req) {
        Budget b = budgetRepo.save(Budget.builder()
                .utilisateurId(u.getId()).categorie(req.getCategorie()).plafondFcfa(req.getPlafondFcfa()).build());
        return ResponseEntity.status(HttpStatus.CREATED).body(b);
    }

    @Data
    public static class NoeudReq {
        private String type;
        @NotBlank private String nom;
        @NotNull @Min(1) private Long objectifFcfa;
        private LocalDate dateEcheance;
    }

    @Data
    public static class VersementReq {
        @NotNull @Min(1) private Long montantFcfa;
    }

    @Data
    public static class BudgetReq {
        @NotBlank private String categorie;
        @NotNull @Min(1) private Long plafondFcfa;
    }
}
