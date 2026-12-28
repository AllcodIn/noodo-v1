package bf.noodo.api.tiers;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tiers")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Tiers {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private Long utilisateurId;
    @Column(nullable = false)
    private String type; // CLIENT ou FOURNISSEUR
    @Column(nullable = false)
    private String nom;
    private String telephone;
    private String formule; // SUR_PLACE, TRAITEUR, LIVRAISON, ABONNEMENT
    @Builder.Default
    private boolean actif = true;
}
