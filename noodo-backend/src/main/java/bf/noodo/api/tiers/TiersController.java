package bf.noodo.api.tiers;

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
public class TiersController {
    private final TiersRepository tiersRepo;
    private final FactureRepository factureRepo;

    @GetMapping("/tiers")
    public List<Tiers> listerTiers(@AuthenticationPrincipal Utilisateur u,
                                   @RequestParam(defaultValue = "CLIENT") String type) {
        return tiersRepo.findByUtilisateurIdAndTypeOrderByIdDesc(u.getId(), type);
    }

    @PostMapping("/tiers")
    public ResponseEntity<Tiers> creerTiers(@AuthenticationPrincipal Utilisateur u, @Valid @RequestBody TiersReq req) {
        if ("GRATUIT".equals(u.getOffre()) && "CLIENT".equals(req.getType())) {
            if (tiersRepo.countByUtilisateurIdAndTypeAndActifTrue(u.getId(), "CLIENT") >= 5) {
                throw new IllegalStateException("Limite de 5 clients atteinte en offre Gratuite. Passez en Premium.");
            }
        }
        Tiers t = tiersRepo.save(Tiers.builder()
                .utilisateurId(u.getId()).type(req.getType()).nom(req.getNom())
                .telephone(req.getTelephone()).formule(req.getFormule()).build());
        return ResponseEntity.status(HttpStatus.CREATED).body(t);
    }

    @GetMapping("/factures")
    public List<Facture> listerFactures(@AuthenticationPrincipal Utilisateur u) {
        return factureRepo.findByUtilisateurIdOrderByEcheanceAsc(u.getId());
    }

    @PostMapping("/factures")
    public ResponseEntity<Facture> creerFacture(@AuthenticationPrincipal Utilisateur u, @Valid @RequestBody FactureReq req) {
        Tiers t = tiersRepo.findById(req.getTiersId())
                .filter(x -> x.getUtilisateurId().equals(u.getId()))
                .orElseThrow(() -> new IllegalArgumentException("Tiers introuvable."));
        Facture f = factureRepo.save(Facture.builder()
                .utilisateurId(u.getId()).tiersId(t.getId()).tiersNom(t.getNom()).typeTiers(t.getType())
                .reference(req.getReference()).echeance(req.getEcheance()).montantTotal(req.getMontantTotal()).build());
        return ResponseEntity.status(HttpStatus.CREATED).body(f);
    }

    @PostMapping("/factures/{id}/reglements")
    public ResponseEntity<Facture> ajouterReglement(@AuthenticationPrincipal Utilisateur u,
                                                    @PathVariable Long id,
                                                    @Valid @RequestBody ReglementReq req) {
        Facture f = factureRepo.findById(id)
                .filter(x -> x.getUtilisateurId().equals(u.getId()))
                .orElseThrow(() -> new IllegalArgumentException("Facture introuvable."));
        f.setMontantPaye(f.getMontantPaye() + req.getMontantFcfa());
        return ResponseEntity.ok(factureRepo.save(f));
    }

    @Data
    public static class TiersReq {
        @NotBlank private String type;
        @NotBlank private String nom;
        private String telephone;
        private String formule;
    }

    @Data
    public static class FactureReq {
        @NotNull private Long tiersId;
        @NotBlank private String reference;
        @NotNull private LocalDate echeance;
        @NotNull @Min(1) private Long montantTotal;
    }

    @Data
    public static class ReglementReq {
        @NotNull @Min(1) private Long montantFcfa;
    }
}
