package bf.noodo.api.journal;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface OperationRepository extends JpaRepository<Operation, Long> {
    List<Operation> findByUtilisateurIdOrderByDateOpDescIdDesc(Long utilisateurId);
    Optional<Operation> findByUuidClient(String uuidClient);
}
