package bf.noodo.api.identity;

import bf.noodo.api.common.JwtUtil;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final UtilisateurRepository repo;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterReq req) {
        if (repo.existsByTelephone(req.getTelephone())) throw new IllegalArgumentException("Numéro déjà utilisé.");
        Utilisateur u = repo.save(Utilisateur.builder().nom(req.getNom()).prenom(req.getPrenom())
                .telephone(req.getTelephone()).motDePasseHash(encoder.encode(req.getMotDePasse())).build());
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("token", jwtUtil.generateToken(u.getTelephone()), "utilisateur", u));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginReq req) {
        Utilisateur u = repo.findByTelephone(req.getTelephone()).orElseThrow(() -> new IllegalArgumentException("Identifiants incorrects."));
        if (!encoder.matches(req.getMotDePasse(), u.getMotDePasseHash())) throw new IllegalArgumentException("Identifiants incorrects.");
        return ResponseEntity.ok(Map.of("token", jwtUtil.generateToken(u.getTelephone()), "utilisateur", u));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal Utilisateur u) { return ResponseEntity.ok(u); }

    @Data public static class RegisterReq {
        @NotBlank private String nom;
        @NotBlank private String prenom;
        @NotBlank @Pattern(regexp = "^\\+226[0-9]{8}$") private String telephone;
        @NotBlank @Size(min = 8) private String motDePasse;
    }
    @Data public static class LoginReq {
        @NotBlank private String telephone;
        @NotBlank private String motDePasse;
    }
}
