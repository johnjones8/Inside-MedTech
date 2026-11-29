/* Inside MedTech: the one list of Pulse Oximeter laboratories.
   A lab is "open" only if it has an href. Every page that shows lab status or counts reads this list,
   so adding href to a lab here is all it takes to mark it open everywhere. */
const ART='engineering-concepts.html#';
const LABS=[
{t:'Light and Tissue Interaction',href:'lab-light.html',d:'How red and infrared light are absorbed and scattered by tissue and by hemoglobin, and why two wavelengths are used.',rel:[['Light absorption and the Beer–Lambert law',ART+'beer-lambert']]},
{t:'PPG Signal Explorer',d:'Change the heart rate, pulse amplitude, and baseline of a synthetic PPG signal and see AC, DC, and period respond.',href:'ppg-signal-explorer.html',rel:[['Photoplethysmography',ART+'ppg']]},
{t:'Noise and Signal Quality',d:'Add electronic noise, baseline drift, movement, and light flicker to a pulse and watch the signal-to-noise ratio fall.',href:'lab-noise.html',rel:[['Signal processing in biomedical devices',ART+'signal-processing']]},
{t:'Filtering and Peak Detection',href:'lab-filter.html',d:'Smooth the noisy signal, find each beat, and estimate the pulse rate, and see what filtering costs.',rel:[['Signal processing in biomedical devices',ART+'signal-processing']]},
{t:'Calibration and SpO₂ Estimation',href:'lab-calibration.html',d:'Combine red and infrared signals into a ratio and learn why an empirical calibration is needed to turn it into a saturation estimate.',rel:[['Photoplethysmography',ART+'ppg']]}];
const LABS_OPEN=LABS.filter(l=>l.href).length;
