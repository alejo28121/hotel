package dev.alejandrogv.hotel;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import dev.alejandrogv.hotel.Auth.Repositories.AuthRepository;
import org.springframework.beans.factory.annotation.Autowired;

import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
class BackendApplicationTests {

	@Autowired
	private AuthRepository authRepository;

	@Test
	void consultaLaTablaDeUsuarios() {
		var usuario = authRepository.SearchByEmail("inexistente@prueba.invalid");

		assertTrue(usuario.isEmpty());
	}

}
