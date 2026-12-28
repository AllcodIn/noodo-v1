package bf.noodo.api.journal;

import bf.noodo.api.identity.Utilisateur;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/operations")
@RequiredArgsConstructor
public class OperationController {
    private final OperationRepository repo;

    @GetMapping
    public List<Operation> lister(@AuthenticationPrincipal Utilisateur user) {
        return repo.findByUtilisateurIdOrderByDateOpDescIdDesc(user.getId());
    }

    @PostMapping
    public ResponseEntity<Operation> creer(@AuthenticationPrincipal Utilisateur user, @Valid @RequestBody OperationReq req) {
        if (req.getUuidClient() != null) {
            var existante = repo.findByUuidClient(req.getUuidClient());
            if (existante.isPresent()) return ResponseEntity.ok(existante.get());
        }
        if (!List.of("RECU", "PAYE").contains(req.getSens())) {
            throw new IllegalArgumentException("Le sens doit être RECU ou PAYE.");
        }
        Operation op = Operation.builder()
                .uuidClient(req.getUuidClient() != null ? req.getUuidClient() : UUID.randomUUID().toString())
                .utilisateurId(user.getId())
                .dateOp(req.getDateOp() != null ? req.getDateOp() : LocalDate.now())
                .libelle(req.getLibelle()).sens(req.getSens()).montantFcfa(req.getMontantFcfa())
                .categorie(req.getCategorie()).moyenPaiement(req.getMoyenPaiement())
                .statut(req.getStatut() != null ? req.getStatut() : "CONFIRME").build();
        return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(op));
    }

    @PostMapping("/{id}/contrepasser")
    @Transactional
    public ResponseEntity<?> contrepasser(@AuthenticationPrincipal Utilisateur user,
                                          @PathVariable Long id,
                                          @Valid @RequestBody ContrepassationReq req) {
        Operation orig = repo.findById(id)
                .filter(o -> o.getUtilisateurId().equals(user.getId()))
                .orElseThrow(() -> new IllegalArgumentException("Opération introuvable."));
        if (!"CONFIRME".equals(orig.getStatut())) {
            throw new IllegalArgumentException("Seule une opération confirmée peut être contrepassée.");
        }
        orig.setStatut("ANNULE");
        repo.save(orig);

        String sensInverse = "RECU".equals(orig.getSens()) ? "PAYE" : "RECU";
        Operation annulation = repo.save(Operation.builder()
                .uuidClient(UUID.randomUUID().toString()).utilisateurId(user.getId()).dateOp(LocalDate.now())
                .libelle("CONTREPASSATION (Annulation #" + orig.getId() + ") : " + orig.getLibelle())
                .sens(sensInverse).montantFcfa(orig.getMontantFcfa()).categorie(orig.getCategorie())
                .moyenPaiement(orig.getMoyenPaiement()).statut("ANNULE").refContrepassation(orig.getId()).build());

        Operation nouvelle = repo.save(Operation.builder()
                .uuidClient(UUID.randomUUID().toString()).utilisateurId(user.getId()).dateOp(LocalDate.now())
                .libelle(req.getNouveauLibelle()).sens(orig.getSens()).montantFcfa(req.getNouveauMontantFcfa())
                .categorie(req.getCategorie() != null ? req.getCategorie() : orig.getCategorie())
                .moyenPaiement(req.getMoyenPaiement() != null ? req.getMoyenPaiement() : orig.getMoyenPaiement())
                .statut("CONFIRME").refContrepassation(orig.getId()).build());

        return ResponseEntity.ok(Map.of("message", "Opération contrepassée",
                "operationAnnulationId", annulation.getId(), "nouvelleOperationId", nouvelle.getId()));
    }

    @Data
    public static class OperationReq {
        private String uuidClient;
        private LocalDate dateOp;
        @NotBlank private String libelle;
        @NotBlank private String sens;
        @NotNull @Min(1) private Long montantFcfa;
        @NotBlank private String categorie;
        @NotBlank private String moyenPaiement;
        private String statut;
    }

    @Data
    public static class ContrepassationReq {
        @NotNull @Min(1) private Long nouveauMontantFcfa;
        @NotBlank private String nouveauLibelle;
        private String categorie;
        private String moyenPaiement;
    }
}
