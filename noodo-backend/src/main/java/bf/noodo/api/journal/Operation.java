package bf.noodo.api.journal;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "operations")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Operation {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true)
    private String uuidClient;
    @Column(nullable = false)
    private Long utilisateurId;
    @Column(nullable = false)
    private LocalDate dateOp;
    @Column(nullable = false)
    private String libelle;
    @Column(nullable = false)
    private String sens; // RECU ou PAYE
    @Column(nullable = false)
    private Long montantFcfa;
    @Column(nullable = false)
    private String categorie;
    @Column(nullable = false)
    private String moyenPaiement;
    @Column(nullable = false)
    private String statut; // BROUILLON, CONFIRME, ANNULE
    private Long refContrepassation;
    private Instant dateCreation = Instant.now();
}
