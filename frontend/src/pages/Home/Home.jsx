import { useContext } from 'react'
import { Link } from 'react-router-dom'
import AuthContext from '../../context/AuthContext.js'
import Header from '../../components/Header/Header.jsx'
import CatCarousel from '../../components/CatCarousel/CatCarousel.jsx'
import Footer from '../../components/Footer/Footer.jsx'
import mielPhoto from '../../assets/miel.jpg'
import './Home.css'

function Home() {
  const { status } = useContext(AuthContext)
  const authenticated = status === 'authenticated'
  return (
    <div className="home">
      <a className="skip-link" href="#main-content">Saltar al contenido</a>

      <Header />

      <main id="main-content" tabIndex={-1}>
        <section id="inicio" className="home-hero container" aria-labelledby="welcome-title">
          <div className="home-hero-content">
            <p className="home-eyebrow"><span aria-hidden="true">♡</span> Un encuentro que lo cambia todo</p>
            <h1 id="welcome-title">Un hogar para cada <span>ronroneo.</span></h1>
            <p className="home-hero-description">
              KittyHome es un centro de adopción de gatitos. Un espacio para conocerlos
              y dar el primer paso hacia una compañía llena de cariño.
            </p>
            <Link className="button-primary" to={authenticated ? '/cats' : '/register'}>
              Comenzá tu experiencia <span aria-hidden="true">→</span>
            </Link>
          </div>
          <figure className="home-hero-photo">
            <img src={mielPhoto} alt="Miel, una gatita naranja y blanca que se asoma junto a una ventana." width="960" height="1440" fetchPriority="high" />
            <figcaption>Pequeños encuentros, grandes historias.</figcaption>
          </figure>
        </section>

        <section id="sobre-nosotros" className="home-about-section home-section-space" aria-labelledby="about-title">
          <div className="container">
            <div className="home-section-heading">
              <p className="home-section-label">Sobre nosotros</p>
              <h2 id="about-title">Pequeñas vidas que merecen un gran hogar</h2>
              <p>En KittyHome creemos que cada gatito merece cuidado, compañía y un hogar responsable. Queremos acercarte a sus historias y ayudarte a conocerlos mejor.</p>
            </div>
            <div className="home-values-grid">
              <article className="home-value-card">
                <span className="home-value-icon" aria-hidden="true">
                  <svg viewBox="0 0 32 32" fill="none">
                    <path d="M16 27 5 16C-2 7 10 1 16 9c6-8 18-2 11 7L16 27Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                  </svg>
                </span>
                <div>
                  <h3>Nuestra misión</h3>
                  <p>Acercar a las personas a los gatitos y promover una adopción consciente y responsable.</p>
                </div>
              </article>
              <article className="home-value-card">
                <span className="home-value-icon" aria-hidden="true">
                  <svg viewBox="0 0 32 32" fill="none">
                    <path d="m4 15 12-11 12 11M7 13v14h18V13M13 27v-9h6v9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <div>
                  <h3>Nuestra visión</h3>
                  <p>Un futuro en el que cada gatito encuentre un hogar donde recibir cariño y cuidado.</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="gatitos" className="home-gallery-section home-section-space container" aria-labelledby="gallery-title">
          <div className="home-section-heading">
            <p className="home-section-label">Conocé su encanto</p>
            <h2 id="gallery-title">Miradas que enamoran</h2>
          </div>
          <CatCarousel />
          <p className="home-gallery-note">Galería ilustrativa. No representa la disponibilidad actual de adopción.</p>
        </section>

        <section id="como-funciona" className="home-steps-section container" aria-labelledby="steps-title">
          <div className="home-section-heading">
            <p className="home-section-label">Cómo funciona</p>
            <h2 id="steps-title">Un comienzo sencillo, una compañía especial</h2>
          </div>
          <ol className="home-steps-list">
            <li>
              <span className="home-step-number" aria-hidden="true">01</span>
              <h3>Creá tu cuenta</h3>
              <p>Registrate para comenzar tu experiencia en KittyHome.</p>
            </li>
            <li>
              <span className="home-step-number" aria-hidden="true">02</span>
              <h3>Conocé a los gatitos</h3>
              <p>Explorá sus perfiles y descubrí sus características.</p>
            </li>
            <li>
              <span className="home-step-number" aria-hidden="true">03</span>
              <h3>Guardá tus favoritos</h3>
              <p>Conservá juntos los perfiles que más te gusten.</p>
            </li>
          </ol>
        </section>

        <section className="home-cta-section container" aria-labelledby="cta-title">
          <p className="home-section-label">Una nueva historia te espera</p>
          <h2 id="cta-title">Tu próxima historia puede empezar con un ronroneo.</h2>
          <p>Conocé KittyHome y preparate para encontrar una compañía especial.</p>
          <div className="home-cta-buttons">
            <Link className="button-primary" to={authenticated ? '/cats' : '/register'}>{authenticated ? 'Ver gatitos' : 'Crear cuenta'}</Link>
            <Link className="button-secondary" to={authenticated ? '/cats' : '/login'}>{authenticated ? 'Continuar en KittyHome' : 'Iniciar sesión'}</Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default Home
