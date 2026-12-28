package bf.noodo.api.identity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "utilisateurs")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Utilisateur {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String nom;
    @Column(nullable = false)
    private String prenom;
    @Column(nullable = false, unique = true)
    private String telephone;
    @JsonIgnore
    @Column(nullable = false)
    private String motDePasseHash;
    @Builder.Default
    @Column(nullable = false)
    private String offre = "GRATUIT";
    @Builder.Default
    @Column(nullable = false)
    private String role = "UTILISATRICE";
    @Builder.Default
    private Instant dateCreation = Instant.now();
}
