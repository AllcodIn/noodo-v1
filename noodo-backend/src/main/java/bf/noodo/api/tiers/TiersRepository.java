package bf.noodo.api.tiers;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TiersRepository extends JpaRepository<Tiers, Long> {
    List<Tiers> findByUtilisateurIdAndTypeOrderByIdDesc(Long utilisateurId, String type);
    long countByUtilisateurIdAndTypeAndActifTrue(Long utilisateurId, String type);
}
